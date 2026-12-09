import { describe, expect, it } from 'vitest'
import { DISHES } from '../data/dishes'
import { candidateDishes, fitScore, gradeFor, healthPoints, mealForHour, NO_PREFS, rankFood } from './food'

const dish = (id: string) => DISHES.find((d) => d.id === id)!

describe('health grades', () => {
  it('grades rice, dal and bhorta as A', () => {
    expect(gradeFor(healthPoints(dish('bhat_dal_bhorta').tags))).toBe('A')
  })

  it('grades deep-fried singara as E', () => {
    expect(gradeFor(healthPoints(dish('singara').tags))).toBe('E')
  })

  it('maps points to grades at the boundaries', () => {
    expect(gradeFor(3)).toBe('A')
    expect(gradeFor(1)).toBe('B')
    expect(gradeFor(0)).toBe('C')
    expect(gradeFor(-2)).toBe('D')
    expect(gradeFor(-3)).toBe('E')
  })
})

describe('candidateDishes', () => {
  it('keeps only dishes for the chosen meal', () => {
    const lunch = candidateDishes(DISHES, 'lunch', NO_PREFS)
    expect(lunch.every((d) => d.meals.includes('lunch'))).toBe(true)
  })

  it('removes non-vegetarian dishes when vegetarian is on', () => {
    const veg = candidateDishes(DISHES, 'lunch', { ...NO_PREFS, vegetarian: true })
    expect(veg.length).toBeGreaterThan(0)
    expect(veg.every((d) => d.tags.includes('vegetarian'))).toBe(true)
  })

  it('removes beef dishes when "no beef" is on', () => {
    const noBeef = candidateDishes(DISHES, 'dinner', { ...NO_PREFS, noBeef: true })
    expect(noBeef.some((d) => d.tags.includes('beef'))).toBe(false)
  })

  it('removes hidden dishes', () => {
    const list = candidateDishes(DISHES, 'lunch', NO_PREFS, ['kacchi'])
    expect(list.some((d) => d.id === 'kacchi')).toBe(false)
  })
})

describe('fitScore', () => {
  it('is 1 when no wishes are set', () => {
    expect(fitScore(dish('kacchi'), NO_PREFS)).toBe(1)
  })

  it('counts the share of wishes matched', () => {
    expect(fitScore(dish('jhalmuri'), { ...NO_PREFS, light: true, spicy: true })).toBe(1)
    expect(fitScore(dish('kacchi'), { ...NO_PREFS, light: true, spicy: true })).toBe(0.5)
  })
})

describe('rankFood', () => {
  it('puts an A-grade dish first for "healthiest" at lunch', () => {
    const lunch = candidateDishes(DISHES, 'lunch', NO_PREFS)
    expect(rankFood(lunch, NO_PREFS, 'healthiest')[0].item.grade).toBe('A')
  })
})

describe('mealForHour', () => {
  it('maps the hour to a meal', () => {
    expect(mealForHour(8)).toBe('breakfast')
    expect(mealForHour(13)).toBe('lunch')
    expect(mealForHour(17)).toBe('snacks')
    expect(mealForHour(21)).toBe('dinner')
    expect(mealForHour(2)).toBe('dinner')
  })
})

describe('dish data', () => {
  it('has unique ids and sensible price ranges', () => {
    const ids = new Set(DISHES.map((d) => d.id))
    expect(ids.size).toBe(DISHES.length)
    for (const d of DISHES) {
      expect(d.price[0]).toBeGreaterThan(0)
      expect(d.price[1]).toBeGreaterThanOrEqual(d.price[0])
      expect(d.meals.length).toBeGreaterThan(0)
    }
  })
})
