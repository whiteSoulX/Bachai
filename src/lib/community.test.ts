import { beforeEach, describe, expect, it } from 'vitest'
import { AREAS } from '../data/dhaka'
import { nearestArea } from './city'
import {
  cityKey,
  communityEnabled,
  communityRange,
  dishKey,
  flushQueue,
  intercityKey,
  lookupCity,
  looksOff,
  myReports,
  submitReport,
  toMap,
  validPrice,
  type CommunityPrice,
} from './community'

// A tiny in-memory localStorage, so the queue can be tested without a browser.
beforeEach(() => {
  const store = new Map<string, string>()
  ;(globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  }
})

const row = (item_key: string, reports: number, p25: number, median: number, p75: number): CommunityPrice => ({
  item_key,
  reports,
  p25,
  median,
  p75,
})

describe('item keys', () => {
  it('builds stable keys that match the database check', () => {
    const keys = [cityKey('mohammadpur', 'uttara', 'cng'), intercityKey('sylhet', 'train_ac'), dishKey('kacchi')]
    for (const k of keys) expect(k).toMatch(/^[a-z0-9_:]+$/)
  })
})

describe('communityRange', () => {
  it('ignores items with fewer than 3 approved reports', () => {
    expect(communityRange(row('x', 2, 300, 350, 400), 1)).toBeNull()
    expect(communityRange(undefined, 1)).toBeNull()
  })

  it('uses the middle half of reported prices, scaled to people or vehicles', () => {
    expect(communityRange(row('x', 5, 300, 350, 400), 1)).toEqual([300, 400])
    expect(communityRange(row('x', 5, 300, 350, 400), 2)).toEqual([600, 800])
  })
})

describe('lookupCity', () => {
  it('falls back to reports for the reverse trip', () => {
    const map = toMap([row(cityKey('uttara', 'mohammadpur', 'cng'), 4, 400, 450, 500)])
    expect(lookupCity(map, 'mohammadpur', 'uttara', 'cng')?.median).toBe(450)
  })

  it('prefers the exact direction when both exist', () => {
    const map = toMap([
      row(cityKey('uttara', 'mohammadpur', 'cng'), 4, 400, 450, 500),
      row(cityKey('mohammadpur', 'uttara', 'cng'), 4, 380, 420, 480),
    ])
    expect(lookupCity(map, 'mohammadpur', 'uttara', 'cng')?.median).toBe(420)
  })
})

describe('report checks', () => {
  it('accepts whole numbers from 1 to 50,000 only', () => {
    expect(validPrice(350)).toBe(true)
    expect(validPrice(0)).toBe(false)
    expect(validPrice(12.5)).toBe(false)
    expect(validPrice(60000)).toBe(false)
  })

  it('flags prices far outside the estimate as a likely typo', () => {
    expect(looksOff(3500, [300, 500])).toBe(true)
    expect(looksOff(50, [300, 500])).toBe(true)
    expect(looksOff(450, [300, 500])).toBe(false)
  })
})

describe('offline queue', () => {
  it('keeps reports on the phone when the database is not connected', async () => {
    expect(communityEnabled).toBe(false)
    const outcome = await submitReport({ item_key: dishKey('kacchi'), kind: 'dish', price: 320, lang: 'bn' })
    expect(outcome).toBe('queued')
    const history = myReports()
    expect(history).toHaveLength(1)
    expect(history[0].sent).toBe(false)
    expect(await flushQueue()).toBe(0)
  })
})

describe('nearestArea', () => {
  it('finds Mohammadpur from a point near Mohammadpur', () => {
    expect(nearestArea(AREAS, { lat: 23.765, lon: 90.36 })?.id).toBe('mohammadpur')
  })

  it('returns nothing for a point outside Dhaka', () => {
    expect(nearestArea(AREAS, { lat: 22.35, lon: 91.78 })).toBeNull() // Chattogram
  })
})
