// Trips inside Dhaka: rickshaw, CNG, ride-share, bus, walking and Metro Rail.
//
// Fixed rates come from published government rates:
//   - CNG auto-rickshaw meter: Tk 40 for the first 2 km, Tk 12 per km after,
//     Tk 2 per minute of waiting (rate set in 2015; most drivers ask more).
//   - City bus: Tk 2.70 per km, minimum Tk 10 (Sept 2026 revision).
//   - Metro Rail MRT Line 6: Tk 5 per km, minimum Tk 20, maximum Tk 100.
// Everything else (speeds, rickshaw and ride-share prices, waiting times) is an
// ESTIMATE, labelled as such in the app until Phase 2 collects real trips.

import type { Text } from '../data/cities'
import { METRO_STATIONS, type Area, type Station } from '../data/dhaka'
import { rank, type Scored } from './scoring'
import { SAFETY_VALUE, type SafetyInfo, type TravelFactor, type TravelPreset } from './travel'
import type { Weights } from './scoring'

export type CityMode = 'walk' | 'rickshaw' | 'cng' | 'bike' | 'car' | 'bus' | 'metro'
export type TimeBand = 'peak' | 'normal' | 'night'

export const CITY_MODE_NAMES: Record<CityMode, Text> = {
  walk: { en: 'Walk', bn: 'হেঁটে' },
  rickshaw: { en: 'Rickshaw', bn: 'রিকশা' },
  cng: { en: 'CNG auto-rickshaw', bn: 'সিএনজি অটোরিকশা' },
  bike: { en: 'Bike ride-share', bn: 'বাইক রাইড শেয়ার' },
  car: { en: 'Car ride-share', bn: 'কার রাইড শেয়ার' },
  bus: { en: 'Local bus', bn: 'লোকাল বাস' },
  metro: { en: 'Metro Rail', bn: 'মেট্রো রেল' },
}

/** Straight roads are rare in Dhaka: road distance ≈ 1.35 × straight-line distance. */
export const ROAD_FACTOR = 1.35

/** Average moving speed, km/h, by time of day. Estimates. */
const SPEED: Record<Exclude<CityMode, 'metro'>, Record<TimeBand, number>> = {
  walk: { peak: 4.5, normal: 4.5, night: 4.5 },
  rickshaw: { peak: 7, normal: 8, night: 9 },
  cng: { peak: 9, normal: 16, night: 25 },
  bike: { peak: 14, normal: 20, night: 30 },
  car: { peak: 7, normal: 15, night: 28 },
  bus: { peak: 6, normal: 11, night: 18 },
}

/** Minutes to find the vehicle, walk to the stop or wait, [low, high]. */
const OVERHEAD: Record<Exclude<CityMode, 'metro'>, [number, number]> = {
  walk: [0, 0],
  rickshaw: [2, 5],
  cng: [5, 12],
  bike: [4, 10],
  car: [5, 12],
  bus: [10, 20],
}

/** People per vehicle for modes priced per vehicle. */
const CAPACITY: Partial<Record<CityMode, number>> = { rickshaw: 2, cng: 3, bike: 1, car: 4 }

const round10 = (n: number) => Math.round(n / 10) * 10
const round5 = (n: number) => Math.round(n / 5) * 5

export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function roadKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  return haversineKm(a, b) * ROAD_FACTOR
}

/** Dhaka rush hours: 7–11 am and 4–9 pm. Night: 10 pm–6 am. */
export function timeBandForHour(hour: number): TimeBand {
  if ((hour >= 7 && hour < 11) || (hour >= 16 && hour < 21)) return 'peak'
  if (hour >= 22 || hour < 6) return 'night'
  return 'normal'
}

/** Official CNG meter fare: Tk 40 for 2 km, Tk 12/km after, Tk 2 per waiting minute. */
export function cngMeterFare(km: number, waitingMinutes: number): number {
  return 40 + 12 * Math.max(0, km - 2) + 2 * Math.max(0, waitingMinutes)
}

/** Official city bus fare: Tk 2.70/km, minimum Tk 10. */
export function busFare(km: number): number {
  return Math.max(10, Math.round(2.7 * km))
}

/** Metro Rail fare: Tk 5/km rounded up to Tk 10, minimum Tk 20, maximum Tk 100. */
export function metroFare(km: number): number {
  return Math.min(100, Math.max(20, Math.ceil((5 * km) / 10) * 10))
}

/** Moving minutes for a road mode, [low, high], including getting the vehicle. */
export function roadMinutes(mode: Exclude<CityMode, 'metro'>, km: number, band: TimeBand): [number, number] {
  const moving = (km / SPEED[mode][band]) * 60
  const [oLo, oHi] = OVERHEAD[mode]
  return [Math.round(moving * 0.85 + oLo), Math.round(moving * 1.3 + oHi)]
}

/** Fare for ONE vehicle (or one person on bus and metro), [low, high]. */
export function roadFare(mode: Exclude<CityMode, 'metro'>, km: number, band: TimeBand): [number, number] {
  const minutes = (km / SPEED[mode][band]) * 60
  switch (mode) {
    case 'walk':
      return [0, 0]
    case 'rickshaw':
      return [Math.max(30, round10(20 + 15 * km)), Math.max(40, round10(30 + 25 * km))]
    case 'cng': {
      // Waiting time = minutes beyond what the trip takes on a clear road (25 km/h).
      const meter = cngMeterFare(km, minutes - (km / 25) * 60)
      return [round10(meter), round10(meter * 1.6)]
    }
    case 'bike': {
      const base = 25 + 14 * km + 1 * minutes
      return [round10(base), round10(base * 1.3)]
    }
    case 'car': {
      const base = 60 + 30 * km + 3 * minutes
      return [round10(base), round10(base * 1.35)]
    }
    case 'bus': {
      const fare = busFare(km)
      return [fare, Math.max(fare, round5(fare * 1.3))]
    }
  }
}

function citySafety(mode: CityMode, band: TimeBand): SafetyInfo {
  const tips: Text[] = []
  let level: SafetyInfo['level'] = 'low'
  if (mode === 'bike') {
    level = 'medium'
    tips.push({
      en: 'A motorbike carries more crash risk than a car; ask for the passenger helmet and wear it.',
      bn: 'মোটরবাইকে গাড়ির চেয়ে দুর্ঘটনার ঝুঁকি বেশি; যাত্রীর হেলমেট চেয়ে নিয়ে পরুন।',
    })
  }
  if (band === 'night') {
    if (mode === 'cng' || mode === 'bike') {
      level = mode === 'bike' ? 'high' : 'medium'
      tips.push({
        en: 'At night, share your trip with someone and note the vehicle number.',
        bn: 'রাতে কাউকে যাত্রার খবর জানান এবং গাড়ির নম্বর লিখে রাখুন।',
      })
    }
    if (mode === 'walk') {
      level = 'medium'
      tips.push({ en: 'At night, keep to main, well-lit roads.', bn: 'রাতে বড় ও আলোকিত রাস্তা দিয়ে চলুন।' })
    }
    if (mode === 'car') {
      tips.push({ en: 'Share the trip from the ride-share app.', bn: 'রাইড শেয়ার অ্যাপ থেকে যাত্রাটি শেয়ার করুন।' })
    }
  }
  if (band === 'peak' && mode === 'bus') {
    tips.push({
      en: 'Very crowded at rush hour; keep your phone and wallet in front pockets.',
      bn: 'ভিড়ের সময় খুব ভিড় থাকে; ফোন ও মানিব্যাগ সামনের পকেটে রাখুন।',
    })
  }
  if (band === 'peak' && mode === 'metro') {
    tips.push({
      en: 'Trains are packed at rush hour; you may have to wait for the next one.',
      bn: 'ভিড়ের সময় ট্রেন ভরা থাকে; পরের ট্রেনের জন্য অপেক্ষা করতে হতে পারে।',
    })
  }
  return { level, tips }
}

function comfortFor(mode: CityMode, band: TimeBand): number {
  switch (mode) {
    case 'car':
      return 4.5
    case 'metro':
      return band === 'peak' ? 3 : 4
    case 'cng':
      return 3
    case 'rickshaw':
    case 'bike':
      return 2.5
    case 'walk':
      return 2
    case 'bus':
      return band === 'peak' ? 1 : 2
  }
}

export interface Leg {
  mode: CityMode
  km: number
  fare: [number, number]
  minutes: [number, number]
  /** Metro legs only. */
  fromStation?: Text
  toStation?: Text
  stops?: number
}

export interface CityOption {
  id: string
  mode: CityMode
  name: Text
  /** Total for the whole group, BDT. */
  fare: [number, number]
  /** Door-to-door minutes, [low, high]. */
  minutes: [number, number]
  comfort: number
  safety: SafetyInfo
  /** Vehicles needed for the group (rickshaw, CNG, bike, car). */
  vehicles?: number
  /** Official CNG meter fare for the group, BDT. */
  meterFare?: number
  note?: Text
  legs?: Leg[]
  source: 'estimate' | 'community'
  /** Approved community reports behind the fare, when source is 'community'. */
  reports?: number
}

/** Walk for short hops, rickshaw for medium, CNG beyond. */
function legModeFor(km: number): Exclude<CityMode, 'metro' | 'bike' | 'car' | 'bus'> {
  if (km <= 1) return 'walk'
  if (km <= 3.5) return 'rickshaw'
  return 'cng'
}

/** The listed area closest to a point, or null when it is more than `maxKm` away in a straight line. */
export function nearestArea(
  areas: Area[],
  p: { lat: number; lon: number },
  maxKm = 6,
): Area | null {
  let best: Area | null = null
  let bestKm = Infinity
  for (const a of areas) {
    const d = haversineKm(p, a)
    if (d < bestKm) {
      best = a
      bestKm = d
    }
  }
  return bestKm <= maxKm ? best : null
}

export function nearestStation(p: { lat: number; lon: number }): { station: Station; km: number } {
  let best = METRO_STATIONS[0]
  let bestKm = Infinity
  for (const s of METRO_STATIONS) {
    const d = roadKm(p, s)
    if (d < bestKm) {
      best = s
      bestKm = d
    }
  }
  return { station: best, km: bestKm }
}

function roadLeg(km: number, band: TimeBand, people: number): Leg {
  const mode = legModeFor(km)
  const cap = CAPACITY[mode]
  const vehicles = cap ? Math.ceil(people / cap) : people
  const [lo, hi] = roadFare(mode, km, band)
  return { mode, km, fare: [lo * vehicles, hi * vehicles], minutes: roadMinutes(mode, km, band) }
}

/** A Metro Rail trip with the road legs to and from the stations, or null when it doesn't help. */
export function metroOption(from: Area, to: Area, band: TimeBand, people: number): CityOption | null {
  if (band === 'night') return null
  const a = nearestStation(from)
  const b = nearestStation(to)
  const rideKm = Math.abs(a.station.km - b.station.km)
  if (a.station.id === b.station.id || rideKm < 3 || a.km > 6 || b.km > 6) return null

  const stops = Math.abs(METRO_STATIONS.indexOf(a.station) - METRO_STATIONS.indexOf(b.station))
  const ride = rideKm * 1.7 // about 34 minutes for the 20 km line
  const metroLeg: Leg = {
    mode: 'metro',
    km: rideKm,
    fare: [metroFare(rideKm) * people, metroFare(rideKm) * people],
    minutes: [Math.round(ride + 3 + 4), Math.round(ride + 8 + 6)], // wait + station entry and exit
    fromStation: a.station.name,
    toStation: b.station.name,
    stops,
  }
  const legs = [roadLeg(a.km, band, people), metroLeg, roadLeg(b.km, band, people)]
  const sum = (pick: (l: Leg) => [number, number]): [number, number] => [
    legs.reduce((s, l) => s + pick(l)[0], 0),
    legs.reduce((s, l) => s + pick(l)[1], 0),
  ]
  return {
    id: 'metro',
    mode: 'metro',
    name: {
      en: `Metro Rail via ${a.station.name.en}`,
      bn: `মেট্রো রেল, ${a.station.name.bn} হয়ে`,
    },
    fare: sum((l) => l.fare),
    minutes: sum((l) => l.minutes),
    comfort: comfortFor('metro', band),
    safety: citySafety('metro', band),
    legs,
    source: 'estimate',
  }
}

/** Every sensible way to get from one Dhaka area to another. */
export function cityOptions(from: Area, to: Area, band: TimeBand, people: number): CityOption[] {
  const km = roadKm(from, to)
  const out: CityOption[] = []
  const add = (mode: Exclude<CityMode, 'metro'>, note?: Text) => {
    const cap = CAPACITY[mode]
    const vehicles = cap ? Math.ceil(people / cap) : people
    const [lo, hi] = roadFare(mode, km, band)
    const option: CityOption = {
      id: mode,
      mode,
      name: CITY_MODE_NAMES[mode],
      fare: [lo * vehicles, hi * vehicles],
      minutes: roadMinutes(mode, km, band),
      comfort: comfortFor(mode, band),
      safety: citySafety(mode, band),
      note,
      source: 'estimate',
    }
    if (cap) option.vehicles = vehicles
    if (mode === 'cng') option.meterFare = round10(lo) * vehicles
    out.push(option)
  }

  if (km <= 2.5) add('walk')
  if (km <= 5) add('rickshaw')
  add('cng')
  add('bike')
  add('car')
  if (km >= 2) {
    add('bus', { en: 'You may need to change buses on the way.', bn: 'পথে বাস বদলাতে হতে পারে।' })
  }
  const metro = metroOption(from, to, band, people)
  if (metro) out.push(metro)
  return out
}

export const midOf = (r: [number, number]) => (r[0] + r[1]) / 2

/**
 * City presets weigh time a little more than intercity ones: an hour lost in
 * Dhaka traffic matters more than a Tk 100 difference.
 */
export const CITY_PRESETS: Record<TravelPreset, Weights<TravelFactor>> = {
  balanced: { cost: 0.3, time: 0.35, safety: 0.2, comfort: 0.15 },
  cheapest: { cost: 0.6, time: 0.15, safety: 0.15, comfort: 0.1 },
  fastest: { cost: 0.15, time: 0.6, safety: 0.15, comfort: 0.1 },
  safest: { cost: 0.15, time: 0.15, safety: 0.6, comfort: 0.1 },
}

/**
 * Fares are compared as fare + Tk 150. Without the offset a Tk 50 bus would
 * look six times better than a Tk 300 Metro trip, even when it takes two hours
 * longer; with it, the gap counts but doesn't swamp time and safety.
 */
export const CITY_COST_OFFSET = 150

export function rankCity(options: CityOption[], preset: TravelPreset): Scored<CityOption, TravelFactor>[] {
  return rank<CityOption, TravelFactor>(
    options,
    {
      cost: { values: (o) => midOf(o.fare) + CITY_COST_OFFSET, higherIsBetter: false },
      time: { values: (o) => midOf(o.minutes), higherIsBetter: false },
      safety: { values: (o) => SAFETY_VALUE[o.safety.level], higherIsBetter: true },
      comfort: { values: (o) => o.comfort, higherIsBetter: true },
    },
    CITY_PRESETS[preset],
  )
}
