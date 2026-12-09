import { describe, expect, it } from 'vitest'
import { findCity } from '../data/cities'
import { findArea } from '../data/dhaka'
import { cityOptions, rankCity } from './city'
import { explainCity, explainTravel } from './explain'
import { rankTravel, travelOptions } from './travel'

describe('explainCity', () => {
  const opts = cityOptions(findArea('mohammadpur')!, findArea('uttara')!, 'peak', 1)

  it('names the pick and its door-to-door time', () => {
    const text = explainCity(rankCity(opts, 'balanced'), 'balanced', 'en')
    expect(text).toContain('Metro Rail')
    expect(text).toContain('door to door')
  })

  it('does not call the pick "fastest" when another option is faster', () => {
    const text = explainCity(rankCity(opts, 'balanced'), 'balanced', 'en')
    expect(text).not.toContain('fastest')
  })

  it('calls it the best balance when it only ties with others on safety', () => {
    const text = explainCity(rankCity(opts, 'balanced'), 'balanced', 'en')
    expect(text).toContain('best balance')
    expect(text).not.toContain('lowest safety concern')
  })

  it('writes Bangla with Bangla digits', () => {
    const text = explainCity(rankCity(opts, 'balanced'), 'balanced', 'bn')
    expect(text).toMatch(/[০-৯]/)
    expect(text).not.toMatch(/[0-9]/)
  })
})

describe('explainTravel', () => {
  it('calls the cheapest pick the best value', () => {
    const opts = travelOptions(findCity('chattogram')!, 1, 'day', 2)
    const text = explainTravel(rankTravel(opts, 'cheapest'), 'cheapest', 'en')
    expect(text).toContain('best value')
  })
})
