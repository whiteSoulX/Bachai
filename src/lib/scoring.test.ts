import { describe, expect, it } from 'vitest'
import { normalise, rank } from './scoring'

describe('normalise', () => {
  it('scales lower-is-better values as a ratio to the cheapest', () => {
    const [a, b, c] = normalise([100, 200, 400], false)
    expect(a).toBe(1)
    expect(b).toBe(0.5)
    expect(c).toBe(0.25)
  })

  it('keeps cheap options apart when one option is far more expensive', () => {
    const [bus, train, flight] = normalise([400, 800, 6500], false)
    expect(bus - train).toBeGreaterThan(0.4)
    expect(flight).toBeLessThan(0.1)
  })

  it('falls back to min-max when a lower-is-better value is zero', () => {
    expect(normalise([0, 50, 100], false)).toEqual([1, 0.5, 0])
  })

  it('scales higher-is-better values so the largest gets 1', () => {
    expect(normalise([1, 3, 5], true)).toEqual([0, 0.5, 1])
  })

  it('gives everyone 1 when all values are equal', () => {
    expect(normalise([7, 7, 7], true)).toEqual([1, 1, 1])
  })

  it('handles an empty list', () => {
    expect(normalise([], true)).toEqual([])
  })
})

describe('rank', () => {
  const items = [
    { id: 'a', cost: 100, time: 5 },
    { id: 'b', cost: 300, time: 1 },
    { id: 'c', cost: 200, time: 3 },
  ]
  const raw = {
    cost: { values: (i: (typeof items)[number]) => i.cost, higherIsBetter: false },
    time: { values: (i: (typeof items)[number]) => i.time, higherIsBetter: false },
  }

  it('puts the cheapest first when cost dominates', () => {
    const r = rank(items, raw, { cost: 0.9, time: 0.1 })
    expect(r[0].item.id).toBe('a')
  })

  it('puts the fastest first when time dominates', () => {
    const r = rank(items, raw, { cost: 0.1, time: 0.9 })
    expect(r[0].item.id).toBe('b')
  })

  it('keeps input order for ties', () => {
    const tied = [
      { id: 'a', cost: 100, time: 200 },
      { id: 'b', cost: 200, time: 100 },
      { id: 'c', cost: 400, time: 400 },
    ]
    const r = rank(tied, raw, { cost: 0.5, time: 0.5 })
    expect(r[0].score).toBeCloseTo(r[1].score)
    expect(r.map((x) => x.item.id)).toEqual(['a', 'b', 'c'])
  })

  it('keeps every score between 0 and 1', () => {
    const r = rank(items, raw, { cost: 2, time: 3 })
    for (const x of r) {
      expect(x.score).toBeGreaterThanOrEqual(0)
      expect(x.score).toBeLessThanOrEqual(1)
    }
  })

  it('works with a single option', () => {
    const r = rank([items[0]], raw, { cost: 0.5, time: 0.5 })
    expect(r[0].score).toBe(1)
  })
})
