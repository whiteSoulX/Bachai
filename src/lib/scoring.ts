// Deterministic ranking used by both modes.
//
// score_k = sum_i w_i * s_{k,i}
// Each factor is scaled 0..1 across the options shown, where 1 = best.

export type Weights<F extends string> = Record<F, number>

/**
 * Scale raw values to 0..1 across options, where 1 = best.
 *
 * Lower-is-better values (cost, time) use a ratio to the best value:
 * an option twice the price of the cheapest scores 0.5. A ratio keeps
 * one very expensive option (a flight) from squashing the differences
 * between the cheaper ones, which plain min-max scaling would do.
 *
 * Higher-is-better values (safety, comfort, health points, which can be
 * negative) use min-max scaling.
 *
 * When every value is equal, every option gets 1 (no one is penalised).
 */
export function normalise(values: number[], higherIsBetter: boolean): number[] {
  if (values.length === 0) return []
  const min = Math.min(...values)
  const max = Math.max(...values)
  if (max === min) return values.map(() => 1)
  if (!higherIsBetter && min > 0) return values.map((v) => min / v)
  return values.map((v) => (higherIsBetter ? (v - min) / (max - min) : (max - v) / (max - min)))
}

export interface Scored<T, F extends string> {
  item: T
  /** Per-factor scores, 0..1, 1 = best. */
  factors: Record<F, number>
  /** Weighted total, 0..1. */
  score: number
}

/**
 * Rank items. `raw` gives each factor's raw value per item, and whether
 * higher raw values are better. Ties keep the input order (stable sort).
 */
export function rank<T, F extends string>(
  items: T[],
  raw: Record<F, { values: (item: T) => number; higherIsBetter: boolean }>,
  weights: Weights<F>,
): Scored<T, F>[] {
  const factorNames = Object.keys(raw) as F[]
  const scaled = {} as Record<F, number[]>
  for (const f of factorNames) {
    scaled[f] = normalise(items.map(raw[f].values), raw[f].higherIsBetter)
  }
  const totalWeight = factorNames.reduce((sum, f) => sum + (weights[f] ?? 0), 0) || 1

  const scored = items.map((item, i) => {
    const factors = {} as Record<F, number>
    let score = 0
    for (const f of factorNames) {
      factors[f] = scaled[f][i]
      score += ((weights[f] ?? 0) / totalWeight) * scaled[f][i]
    }
    return { item, factors, score, index: i }
  })

  scored.sort((a, b) => b.score - a.score || a.index - b.index)
  return scored.map(({ item, factors, score }) => ({ item, factors, score }))
}

/** The factor that contributes most to an option's weighted score. */
export function strongestFactor<F extends string>(
  winner: Record<F, number>,
  weights: Weights<F>,
): F {
  const names = Object.keys(winner) as F[]
  return names.reduce((best, f) =>
    winner[f] * (weights[f] ?? 0) > winner[best] * (weights[best] ?? 0) ? f : best,
  )
}
