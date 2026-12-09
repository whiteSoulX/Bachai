import { describe, expect, it } from 'vitest'
import { CITIES, findCity } from '../data/cities'
import { rankTravel, safetyFor, travelOptions } from './travel'

const JULY = 6
const MARCH = 2
const JANUARY = 0

describe('travelOptions', () => {
  it('offers bus, train and flight to Sylhet but no launch', () => {
    const modes = travelOptions(findCity('sylhet')!, 1, 'day', MARCH).map((o) => o.mode)
    expect(modes).toContain('bus_ac')
    expect(modes).toContain('train_ac')
    expect(modes).toContain('flight')
    expect(modes).not.toContain('launch_cabin')
  })

  it('offers launches to Barishal', () => {
    const modes = travelOptions(findCity('barishal')!, 1, 'night', MARCH).map((o) => o.mode)
    expect(modes).toContain('launch_deck')
    expect(modes).toContain('launch_cabin')
  })

  it('offers only buses to Bandarban', () => {
    const modes = travelOptions(findCity('bandarban')!, 1, 'day', MARCH).map((o) => o.mode)
    expect(modes.every((m) => m.startsWith('bus'))).toBe(true)
  })

  it('multiplies fares by the number of people', () => {
    const one = travelOptions(findCity('sylhet')!, 1, 'day', MARCH)[0].fare
    const three = travelOptions(findCity('sylhet')!, 3, 'day', MARCH)[0].fare
    expect(three).toEqual([one[0] * 3, one[1] * 3])
  })

  it('adds the road leg after a flight that lands in another city', () => {
    const khulna = travelOptions(findCity('khulna')!, 1, 'day', MARCH).find((o) => o.mode === 'flight')!
    // 40 min flight + 2.5 h airport time + 1.5 h road from Jashore
    expect(khulna.hours[0]).toBeCloseTo(40 / 60 + 2.5 + 1.5)
    expect(khulna.note?.en).toContain('Jashore')
  })

  it('labels every Phase 1 route as an estimate', () => {
    for (const c of CITIES) expect(c.source).toBe('estimate')
  })
})

describe('safetyFor', () => {
  it('rates a daytime train as low concern', () => {
    expect(safetyFor('train_ac', 'day', MARCH).level).toBe('low')
  })

  it('raises a night bus to medium with a tip', () => {
    const s = safetyFor('bus_nonac', 'night', MARCH)
    expect(s.level).toBe('medium')
    expect(s.tips.length).toBeGreaterThan(0)
  })

  it('rates a launch in the monsoon as high concern', () => {
    expect(safetyFor('launch_deck', 'night', JULY).level).toBe('high')
  })

  it('warns about winter fog for flights', () => {
    expect(safetyFor('flight', 'morning', JANUARY).tips.some((t) => t.en.includes('fog'))).toBe(true)
  })
})

describe('rankTravel', () => {
  const options = travelOptions(findCity('chattogram')!, 1, 'day', MARCH)

  it('ranks the non-AC train first for "cheapest"', () => {
    expect(rankTravel(options, 'cheapest')[0].item.mode).toBe('train_chair')
  })

  it('ranks the flight first for "fastest"', () => {
    expect(rankTravel(options, 'fastest')[0].item.mode).toBe('flight')
  })
})
