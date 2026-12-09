import { describe, expect, it } from 'vitest'
import { findArea } from '../data/dhaka'
import {
  busFare,
  cityOptions,
  cngMeterFare,
  metroFare,
  nearestStation,
  rankCity,
  roadKm,
  timeBandForHour,
} from './city'

const area = (id: string) => findArea(id)!

describe('official fare rules', () => {
  it('charges the CNG meter rate: Tk 40 for 2 km, Tk 12 per km after, Tk 2 per waiting minute', () => {
    expect(cngMeterFare(2, 0)).toBe(40)
    expect(cngMeterFare(5, 0)).toBe(76)
    expect(cngMeterFare(5, 10)).toBe(96)
  })

  it('charges city buses Tk 2.70 per km with a Tk 10 minimum', () => {
    expect(busFare(2)).toBe(10)
    expect(busFare(10)).toBe(27)
  })

  it('matches published Metro Rail fares', () => {
    expect(metroFare(1)).toBe(20) // minimum
    expect(metroFare(11.73)).toBe(60) // Uttara North to Agargaon
    expect(metroFare(14)).toBe(70) // Uttara North to Farmgate
    expect(metroFare(6.1)).toBe(40) // Farmgate to Motijheel
    expect(metroFare(20.1)).toBe(100) // whole line, capped
  })
})

describe('distances and stations', () => {
  it('estimates Mohammadpur to Uttara at roughly 15 to 20 km by road', () => {
    const km = roadKm(area('mohammadpur'), area('uttara'))
    expect(km).toBeGreaterThan(14)
    expect(km).toBeLessThan(20)
  })

  it('finds Agargaon or Shewrapara as the station nearest Mohammadpur and Shyamoli', () => {
    expect(['agargaon', 'shewrapara']).toContain(nearestStation(area('shyamoli')).station.id)
  })
})

describe('timeBandForHour', () => {
  it('marks Dhaka rush hours and night', () => {
    expect(timeBandForHour(8)).toBe('peak')
    expect(timeBandForHour(18)).toBe('peak')
    expect(timeBandForHour(13)).toBe('normal')
    expect(timeBandForHour(23)).toBe('night')
    expect(timeBandForHour(3)).toBe('night')
  })
})

describe('cityOptions', () => {
  it('offers ride-shares, bus and a Metro combination from Mohammadpur to Uttara', () => {
    const modes = cityOptions(area('mohammadpur'), area('uttara'), 'peak', 1).map((o) => o.mode)
    expect(modes).toEqual(expect.arrayContaining(['cng', 'bike', 'car', 'bus', 'metro']))
    expect(modes).not.toContain('walk')
    expect(modes).not.toContain('rickshaw')
  })

  it('builds the Metro trip from three legs whose costs add up', () => {
    const metro = cityOptions(area('mohammadpur'), area('uttara'), 'normal', 1).find((o) => o.mode === 'metro')!
    expect(metro.legs).toHaveLength(3)
    expect(metro.legs![1].mode).toBe('metro')
    const low = metro.legs!.reduce((s, l) => s + l.fare[0], 0)
    expect(metro.fare[0]).toBe(low)
  })

  it('drops the Metro at night', () => {
    const modes = cityOptions(area('mohammadpur'), area('uttara'), 'night', 1).map((o) => o.mode)
    expect(modes).not.toContain('metro')
  })

  it('offers walking and a rickshaw for a short hop, and no bus', () => {
    const modes = cityOptions(area('farmgate'), area('kawran_bazar'), 'normal', 1).map((o) => o.mode)
    expect(modes).toContain('walk')
    expect(modes).toContain('rickshaw')
    expect(modes).not.toContain('bus')
  })

  it('books one bike per person but one CNG for up to three people', () => {
    const opts = cityOptions(area('dhanmondi'), area('gulshan'), 'normal', 3)
    const bike = opts.find((o) => o.mode === 'bike')!
    const cng = opts.find((o) => o.mode === 'cng')!
    expect(bike.vehicles).toBe(3)
    expect(cng.vehicles).toBe(1)
    const single = cityOptions(area('dhanmondi'), area('gulshan'), 'normal', 1).find((o) => o.mode === 'bike')!
    expect(bike.fare[0]).toBe(single.fare[0] * 3)
  })

  it('makes rush hour slower than normal hours by car', () => {
    const peak = cityOptions(area('mohammadpur'), area('uttara'), 'peak', 1).find((o) => o.mode === 'car')!
    const normal = cityOptions(area('mohammadpur'), area('uttara'), 'normal', 1).find((o) => o.mode === 'car')!
    expect(peak.minutes[0]).toBeGreaterThan(normal.minutes[0])
  })

  it('shows the CNG meter fare as the low end of the range', () => {
    const cng = cityOptions(area('mohammadpur'), area('uttara'), 'normal', 1).find((o) => o.mode === 'cng')!
    expect(cng.meterFare).toBe(cng.fare[0])
    expect(cng.fare[1]).toBeGreaterThan(cng.fare[0])
  })
})

describe('rankCity', () => {
  it('picks the bus for "cheapest" on a long trip', () => {
    const opts = cityOptions(area('mohammadpur'), area('uttara'), 'normal', 1)
    expect(rankCity(opts, 'cheapest')[0].item.mode).toBe('bus')
  })

  it('does not pick a car for "fastest" at rush hour', () => {
    const opts = cityOptions(area('mohammadpur'), area('uttara'), 'peak', 1)
    expect(rankCity(opts, 'fastest')[0].item.mode).not.toBe('car')
  })
})

describe('balanced pick', () => {
  it('prefers the Metro combination from Mohammadpur to Uttara at rush hour', () => {
    const opts = cityOptions(area('mohammadpur'), area('uttara'), 'peak', 1)
    expect(rankCity(opts, 'balanced')[0].item.mode).toBe('metro')
  })
})
