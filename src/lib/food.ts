import type { Text } from '../data/cities'
import type { Dish, Meal, Tag } from '../data/dishes'
import { rank, type Scored, type Weights } from './scoring'

export type FoodFactor = 'cost' | 'health' | 'fit'
export type FoodPreset = 'balanced' | 'cheapest' | 'healthiest'
export type Grade = 'A' | 'B' | 'C' | 'D' | 'E'

export const FOOD_PRESETS: Record<FoodPreset, Weights<FoodFactor>> = {
  balanced: { cost: 0.35, health: 0.4, fit: 0.25 },
  cheapest: { cost: 0.65, health: 0.2, fit: 0.15 },
  healthiest: { cost: 0.15, health: 0.7, fit: 0.15 },
}

/** Points per tag. Positive = better for everyday eating. */
export const HEALTH_POINTS: Partial<Record<Tag, number>> = {
  veg: 2,
  fruit: 2,
  pulse: 1,
  protein: 1,
  dairy: 1,
  wholegrain: 1,
  light: 1,
  fried: -2,
  sugar: -2,
  oily: -1,
  refined: -1,
  redmeat: -1,
  processed: -1,
}

export const TAG_WORDS: Partial<Record<Tag, Text>> = {
  veg: { en: 'vegetables', bn: 'সবজি' },
  fruit: { en: 'fruit', bn: 'ফল' },
  pulse: { en: 'lentils or chickpeas', bn: 'ডাল বা বুট' },
  protein: { en: 'protein', bn: 'প্রোটিন' },
  dairy: { en: 'doi or milk', bn: 'দই বা দুধ' },
  wholegrain: { en: 'whole wheat', bn: 'আটা' },
  light: { en: 'light', bn: 'হালকা' },
  fried: { en: 'deep-fried', bn: 'ডুবো তেলে ভাজা' },
  sugar: { en: 'high sugar', bn: 'বেশি চিনি' },
  oily: { en: 'oily', bn: 'তেল বেশি' },
  refined: { en: 'white flour or rice', bn: 'ময়দা বা সাদা চাল' },
  redmeat: { en: 'red meat', bn: 'লাল মাংস' },
  processed: { en: 'processed', bn: 'প্রক্রিয়াজাত' },
}

export function healthPoints(tags: Tag[]): number {
  return tags.reduce((sum, t) => sum + (HEALTH_POINTS[t] ?? 0), 0)
}

export function gradeFor(points: number): Grade {
  if (points >= 3) return 'A'
  if (points >= 1) return 'B'
  if (points === 0) return 'C'
  if (points >= -2) return 'D'
  return 'E'
}

/** A short reason: the two strongest good points, then the two strongest bad points. */
export function healthReason(tags: Tag[]): { good: Text[]; bad: Text[] } {
  const scoredTags = tags.filter((t) => HEALTH_POINTS[t] !== undefined && TAG_WORDS[t])
  const good = scoredTags
    .filter((t) => (HEALTH_POINTS[t] ?? 0) > 0)
    .sort((a, b) => (HEALTH_POINTS[b] ?? 0) - (HEALTH_POINTS[a] ?? 0))
    .slice(0, 2)
    .map((t) => TAG_WORDS[t] as Text)
  const bad = scoredTags
    .filter((t) => (HEALTH_POINTS[t] ?? 0) < 0)
    .sort((a, b) => (HEALTH_POINTS[a] ?? 0) - (HEALTH_POINTS[b] ?? 0))
    .slice(0, 2)
    .map((t) => TAG_WORDS[t] as Text)
  return { good, bad }
}

export interface FoodPrefs {
  vegetarian: boolean
  noBeef: boolean
  light: boolean
  spicy: boolean
  sweet: boolean
}

export const NO_PREFS: FoodPrefs = {
  vegetarian: false,
  noBeef: false,
  light: false,
  spicy: false,
  sweet: false,
}

/** Hard filters: meal, vegetarian, no beef, hidden items. */
export function candidateDishes(
  dishes: Dish[],
  meal: Meal,
  prefs: FoodPrefs,
  hidden: string[] = [],
): Dish[] {
  return dishes.filter(
    (d) =>
      d.meals.includes(meal) &&
      !hidden.includes(d.id) &&
      (!prefs.vegetarian || d.tags.includes('vegetarian')) &&
      (!prefs.noBeef || !d.tags.includes('beef')),
  )
}

/** Soft preferences: share of chosen wishes the dish matches (1 when none chosen). */
export function fitScore(dish: Dish, prefs: FoodPrefs): number {
  const wishes: Tag[] = []
  if (prefs.light) wishes.push('light')
  if (prefs.spicy) wishes.push('spicy')
  if (prefs.sweet) wishes.push('sweet')
  if (wishes.length === 0) return 1
  return wishes.filter((w) => dish.tags.includes(w)).length / wishes.length
}

export interface FoodOption {
  dish: Dish
  grade: Grade
  points: number
  fit: number
}

export function rankFood(
  dishes: Dish[],
  prefs: FoodPrefs,
  preset: FoodPreset,
): Scored<FoodOption, FoodFactor>[] {
  const options: FoodOption[] = dishes.map((dish) => {
    const points = healthPoints(dish.tags)
    return { dish, points, grade: gradeFor(points), fit: fitScore(dish, prefs) }
  })
  return rank<FoodOption, FoodFactor>(
    options,
    {
      cost: { values: (o) => (o.dish.price[0] + o.dish.price[1]) / 2, higherIsBetter: false },
      health: { values: (o) => o.points, higherIsBetter: true },
      fit: { values: (o) => o.fit, higherIsBetter: true },
    },
    FOOD_PRESETS[preset],
  )
}

/** Meal that fits the current hour in Dhaka. */
export function mealForHour(hour: number): Meal {
  if (hour >= 4 && hour < 11) return 'breakfast'
  if (hour >= 11 && hour < 16) return 'lunch'
  if (hour >= 16 && hour < 19) return 'snacks'
  return 'dinner'
}

export function mapsSearchUrl(query: string, areaName: string): string {
  const q = `${query} near ${areaName}, Dhaka`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}
