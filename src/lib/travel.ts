import type { City, ModeId, Text } from '../data/cities'
import { rank, strongestFactor, type Scored, type Weights } from './scoring'

export type TravelFactor = 'cost' | 'time' | 'safety' | 'comfort'
export type TravelPreset = 'balanced' | 'cheapest' | 'fastest' | 'safest'
export type TimeOfDay = 'morning' | 'day' | 'night'
export type SafetyLevel = 'low' | 'medium' | 'high'

export const TRAVEL_PRESETS: Record<TravelPreset, Weights<TravelFactor>> = {
  balanced: { cost: 0.35, time: 0.25, safety: 0.25, comfort: 0.15 },
  cheapest: { cost: 0.6, time: 0.15, safety: 0.15, comfort: 0.1 },
  fastest: { cost: 0.15, time: 0.6, safety: 0.15, comfort: 0.1 },
  safest: { cost: 0.15, time: 0.15, safety: 0.6, comfort: 0.1 },
}

export const MODE_NAMES: Record<ModeId, Text> = {
  bus_nonac: { en: 'Non-AC bus', bn: 'নন-এসি বাস' },
  bus_ac: { en: 'AC bus', bn: 'এসি বাস' },
  train_chair: { en: 'Train, non-AC chair', bn: 'ট্রেন, শোভন চেয়ার' },
  train_ac: { en: 'Train, AC seat', bn: 'ট্রেন, এসি সিট' },
  flight: { en: 'Flight', bn: 'বিমান' },
  launch_deck: { en: 'Launch, deck', bn: 'লঞ্চ, ডেক' },
  launch_cabin: { en: 'Launch, cabin', bn: 'লঞ্চ, কেবিন' },
}

/** Comfort on a 1..5 scale. */
const COMFORT: Record<ModeId, number> = {
  flight: 5,
  train_ac: 4.5,
  bus_ac: 4,
  launch_cabin: 4,
  train_chair: 3,
  bus_nonac: 2,
  launch_deck: 1.5,
}

/** Hours added for getting to the terminal, waiting and reaching the final address. */
const ACCESS_HOURS: Record<ModeId, number> = {
  bus_nonac: 1,
  bus_ac: 1,
  train_chair: 1,
  train_ac: 1,
  flight: 2.5,
  launch_deck: 1,
  launch_cabin: 1,
}

export const SAFETY_VALUE: Record<SafetyLevel, number> = { low: 1, medium: 0.6, high: 0.2 }

const round10 = (n: number) => Math.round(n / 10) * 10

/** Estimated one-way fare per person, BDT. Phase 1 estimates only. */
export function estimateFare(mode: ModeId, km: number): [number, number] {
  switch (mode) {
    case 'bus_nonac':
      return [round10(km * 2.2), round10(km * 2.7)]
    case 'bus_ac':
      return [round10(km * 4), round10(km * 6)]
    case 'train_chair':
      return [round10(km * 1.4), round10(km * 1.7)]
    case 'train_ac':
      return [round10(km * 2.7), round10(km * 3.4)]
    case 'flight':
      return [4500, 8500]
    case 'launch_deck':
      return [300, 500]
    case 'launch_cabin':
      return [1200, 2500]
  }
}

export interface SafetyInfo {
  level: SafetyLevel
  tips: Text[]
}

const isFogSeason = (month: number) => month === 11 || month === 0 || month === 1 // Dec-Feb
const isMonsoon = (month: number) => month >= 5 && month <= 8 // Jun-Sep

/**
 * Rule-based safety level. It describes the trip (mode, time, season),
 * never an area or a group of people.
 */
export function safetyFor(mode: ModeId, time: TimeOfDay, month: number): SafetyInfo {
  const tips: Text[] = []
  let level: SafetyLevel = 'low'

  if (mode === 'bus_ac' || mode === 'bus_nonac') {
    if (time === 'night') {
      level = 'medium'
      tips.push({
        en: 'Night bus: choose a well-known operator and share your trip with someone.',
        bn: 'রাতের বাস: পরিচিত অপারেটর বেছে নিন এবং কাউকে যাত্রার খবর জানিয়ে রাখুন।',
      })
    }
    if (isMonsoon(month)) {
      tips.push({
        en: 'Monsoon: roads can flood; allow extra time.',
        bn: 'বর্ষাকাল: রাস্তায় পানি জমতে পারে; হাতে বাড়তি সময় রাখুন।',
      })
    }
  }

  if (mode === 'train_chair' || mode === 'train_ac') {
    if (time === 'night') {
      tips.push({
        en: 'Overnight train: keep bags locked and close to you.',
        bn: 'রাতের ট্রেন: ব্যাগ তালা দিয়ে কাছে রাখুন।',
      })
    }
  }

  if (mode === 'launch_deck' || mode === 'launch_cabin') {
    level = 'medium'
    tips.push({
      en: 'Check the weather before boarding; launches stop during storm warnings.',
      bn: 'ওঠার আগে আবহাওয়া দেখে নিন; ঝড়ের সতর্কতায় লঞ্চ চলাচল বন্ধ থাকে।',
    })
    if (isFogSeason(month)) {
      tips.push({
        en: 'Winter fog can delay launches by several hours.',
        bn: 'শীতের কুয়াশায় লঞ্চ কয়েক ঘণ্টা দেরি হতে পারে।',
      })
    }
    if (isMonsoon(month)) {
      level = 'high'
      tips.push({
        en: 'Monsoon: rivers are rough; prefer the bus or a flight on stormy days.',
        bn: 'বর্ষাকাল: নদী উত্তাল থাকে; ঝড়ের দিনে বাস বা বিমান বেছে নিন।',
      })
    }
  }

  if (mode === 'flight' && isFogSeason(month)) {
    tips.push({
      en: 'Winter fog can delay early-morning flights.',
      bn: 'শীতের কুয়াশায় ভোরের ফ্লাইট দেরি হতে পারে।',
    })
  }

  return { level, tips }
}

export interface TravelOption {
  mode: ModeId
  name: Text
  /** Fare for the whole group, BDT. */
  fare: [number, number]
  /** Door-to-door hours, [fastest, slowest]. */
  hours: [number, number]
  comfort: number
  safety: SafetyInfo
  note?: Text
  source: 'estimate' | 'checked' | 'community'
  /** Approved community reports behind the fare, when source is 'community'. */
  reports?: number
}

/** Every realistic way to reach `city` from Dhaka. */
export function travelOptions(
  city: City,
  people: number,
  time: TimeOfDay,
  month: number,
): TravelOption[] {
  const out: TravelOption[] = []
  const add = (mode: ModeId, inVehicle: [number, number], extra = 0, note?: Text) => {
    const [lo, hi] = estimateFare(mode, city.roadKm)
    out.push({
      mode,
      name: MODE_NAMES[mode],
      fare: [lo * people, hi * people],
      hours: [inVehicle[0] + ACCESS_HOURS[mode] + extra, inVehicle[1] + ACCESS_HOURS[mode] + extra],
      comfort: COMFORT[mode],
      safety: safetyFor(mode, time, month),
      note,
      source: city.source,
    })
  }

  add('bus_nonac', city.bus)
  add('bus_ac', city.bus)
  if (city.train) {
    add('train_chair', city.train)
    add('train_ac', city.train)
  }
  if (city.launch) {
    add('launch_deck', city.launch)
    add('launch_cabin', city.launch)
  }
  if (city.flight) {
    const h = city.flight.minutes / 60
    const via = city.flight.via
    add(
      'flight',
      [h, h],
      city.flight.extraHours ?? 0,
      via ? { en: `Lands at ${via.en}, then by road.`, bn: `${via.bn} বিমানবন্দরে নেমে সড়কপথে।` } : undefined,
    )
  }
  return out
}

export const mid = (r: [number, number]) => (r[0] + r[1]) / 2

export function rankTravel(
  options: TravelOption[],
  preset: TravelPreset,
): Scored<TravelOption, TravelFactor>[] {
  return rank<TravelOption, TravelFactor>(
    options,
    {
      cost: { values: (o) => mid(o.fare), higherIsBetter: false },
      time: { values: (o) => mid(o.hours), higherIsBetter: false },
      safety: { values: (o) => SAFETY_VALUE[o.safety.level], higherIsBetter: true },
      comfort: { values: (o) => o.comfort, higherIsBetter: true },
    },
    TRAVEL_PRESETS[preset],
  )
}

export function travelReasonFactor(
  pick: Scored<TravelOption, TravelFactor>,
  preset: TravelPreset,
): TravelFactor {
  return strongestFactor(pick.factors, TRAVEL_PRESETS[preset])
}
