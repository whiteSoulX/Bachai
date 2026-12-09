// Template explanations for the best pick. Phase 3 replaces these with
// Claude-written reasons, keeping these templates as the fallback.

import type { Scored } from './scoring'
import { digits, hoursRange, minutesRange, taka, takaRange, type Lang } from './i18n'
import {
  mid,
  TRAVEL_PRESETS,
  type TravelFactor,
  type TravelOption,
  type TravelPreset,
} from './travel'
import type { FoodFactor, FoodOption } from './food'
import { CITY_PRESETS, midOf, type CityOption } from './city'

const TRAVEL_PHRASE: Record<TravelFactor, { en: string; bn: string }> = {
  cost: { en: 'gives the best value', bn: 'খরচের তুলনায় সবচেয়ে ভালো' },
  time: { en: 'gets you there fastest', bn: 'সবচেয়ে কম সময়ে পৌঁছে দেয়' },
  safety: { en: 'has the lowest safety concern', bn: 'নিরাপত্তায় সবচেয়ে এগিয়ে' },
  comfort: { en: 'is the most comfortable', bn: 'সবচেয়ে আরামদায়ক' },
}

const BALANCE_PHRASE = {
  en: 'gives the best balance of cost, time and safety',
  bn: 'খরচ, সময় ও নিরাপত্তার সেরা ভারসাম্য দেয়',
}

/**
 * Say "fastest" or "best value" only when the pick alone is the best on that
 * factor; when it ties with others (several "low concern" options, say) or
 * leads on nothing, describe it as the best balance.
 */
function reasonPhrase(
  ranked: Scored<unknown, TravelFactor>[],
  weights: Record<TravelFactor, number>,
  lang: Lang,
): string {
  const factors = ranked[0].factors
  const uniqueBest = (f: TravelFactor) =>
    factors[f] >= 0.999 && ranked.filter((r) => r.factors[f] >= 0.999).length === 1
  const best = (Object.keys(factors) as TravelFactor[]).filter(uniqueBest)
  if (best.length === 0) return BALANCE_PHRASE[lang]
  const f = best.reduce((a, b) => ((weights[b] ?? 0) > (weights[a] ?? 0) ? b : a))
  return TRAVEL_PHRASE[f][lang]
}

function hoursDiff(h: number, lang: Lang): string {
  const rounded = Math.max(0.5, Math.round(h * 2) / 2)
  const s = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  return lang === 'bn' ? `${digits(s, lang)} ঘণ্টা` : `${s} h`
}

export function explainTravel(
  ranked: Scored<TravelOption, TravelFactor>[],
  preset: TravelPreset,
  lang: Lang,
): string {
  if (ranked.length === 0) return ''
  const pick = ranked[0]
  const p = pick.item
  const name = p.name[lang]
  const phrase = reasonPhrase(ranked, TRAVEL_PRESETS[preset], lang)
  const head =
    lang === 'bn'
      ? `${name} ${phrase}: ${takaRange(p.fare, lang)}, দরজা থেকে দরজা ${hoursRange(p.hours, lang)}।`
      : `${name} ${phrase}: ${takaRange(p.fare, lang)}, ${hoursRange(p.hours, lang)} door to door.`

  const others = ranked.slice(1).map((r) => r.item)
  if (others.length === 0) return head

  const cheapest = others.reduce((a, b) => (mid(b.fare) < mid(a.fare) ? b : a))
  const fastest = others.reduce((a, b) => (mid(b.hours) < mid(a.hours) ? b : a))

  if (mid(cheapest.fare) < mid(p.fare)) {
    const saving = taka(mid(p.fare) - mid(cheapest.fare), lang)
    const slower = mid(cheapest.hours) - mid(p.hours)
    if (slower >= 0.5) {
      return lang === 'bn'
        ? `${head} ${cheapest.name.bn} প্রায় ${saving} সস্তা, তবে ${hoursDiff(slower, lang)} বেশি লাগে।`
        : `${head} ${cheapest.name.en} is about ${saving} cheaper but takes ${hoursDiff(slower, lang)} longer.`
    }
    return lang === 'bn'
      ? `${head} ${cheapest.name.bn} প্রায় ${saving} সস্তা, তবে আরাম বা নিরাপত্তায় পিছিয়ে।`
      : `${head} ${cheapest.name.en} is about ${saving} cheaper but scores lower on comfort or safety.`
  }

  if (mid(fastest.hours) < mid(p.hours) - 0.5) {
    const extra = taka(mid(fastest.fare) - mid(p.fare), lang)
    const faster = mid(p.hours) - mid(fastest.hours)
    return lang === 'bn'
      ? `${head} ${fastest.name.bn} ${hoursDiff(faster, lang)} দ্রুত, তবে প্রায় ${extra} বেশি খরচ।`
      : `${head} ${fastest.name.en} is ${hoursDiff(faster, lang)} faster but costs about ${extra} more.`
  }
  return head
}

export function explainFood(ranked: Scored<FoodOption, FoodFactor>[], lang: Lang): string {
  if (ranked.length === 0) return ''
  const p = ranked[0].item
  const head =
    lang === 'bn'
      ? `${p.dish.name.bn}: জনপ্রতি ${takaRange(p.dish.price, lang)}, স্বাস্থ্য গ্রেড ${p.grade}।`
      : `${p.dish.name.en}: ${takaRange(p.dish.price, lang)} per person, health grade ${p.grade}.`

  const others = ranked.slice(1).map((r) => r.item)
  if (others.length === 0) return head
  const priceMid = (o: FoodOption) => (o.dish.price[0] + o.dish.price[1]) / 2

  const cheapest = others.reduce((a, b) => (priceMid(b) < priceMid(a) ? b : a))
  if (priceMid(cheapest) < priceMid(p) && cheapest.points < p.points) {
    const diff = taka(priceMid(p) - priceMid(cheapest), lang)
    return lang === 'bn'
      ? `${head} ${cheapest.dish.name.bn} ${diff} কম, তবে গ্রেড ${cheapest.grade}।`
      : `${head} ${cheapest.dish.name.en} costs ${diff} less but grades ${cheapest.grade}.`
  }

  const healthiest = others.reduce((a, b) => (b.points > a.points ? b : a))
  if (healthiest.points > p.points) {
    const diff = taka(priceMid(healthiest) - priceMid(p), lang)
    return lang === 'bn'
      ? `${head} ${healthiest.dish.name.bn} গ্রেড ${healthiest.grade}, তবে প্রায় ${diff} বেশি।`
      : `${head} ${healthiest.dish.name.en} grades ${healthiest.grade} for about ${diff} more.`
  }
  return head
}

// ---------- City trips ----------


function minutesDiff(m: number, lang: Lang): string {
  return minutesRange([m, m], lang)
}

export function explainCity(
  ranked: Scored<CityOption, TravelFactor>[],
  preset: TravelPreset,
  lang: Lang,
): string {
  if (ranked.length === 0) return ''
  const pick = ranked[0]
  const p = pick.item
  const phrase = reasonPhrase(ranked, CITY_PRESETS[preset], lang)
  const cost = p.fare[1] === 0 ? (lang === 'bn' ? 'বিনা খরচে' : 'free') : takaRange(p.fare, lang)
  const head =
    lang === 'bn'
      ? `${p.name.bn} ${phrase}: ${cost}, দরজা থেকে দরজা ${minutesRange(p.minutes, lang)}।`
      : `${p.name.en} ${phrase}: ${cost}, ${minutesRange(p.minutes, lang)} door to door.`

  const others = ranked.slice(1).map((r) => r.item)
  if (others.length === 0) return head
  const cheapest = others.reduce((a, b) => (midOf(b.fare) < midOf(a.fare) ? b : a))
  const fastest = others.reduce((a, b) => (midOf(b.minutes) < midOf(a.minutes) ? b : a))

  if (midOf(cheapest.fare) < midOf(p.fare) && midOf(cheapest.minutes) - midOf(p.minutes) >= 10) {
    const saving = taka(midOf(p.fare) - midOf(cheapest.fare), lang)
    const slower = minutesDiff(midOf(cheapest.minutes) - midOf(p.minutes), lang)
    return lang === 'bn'
      ? `${head} ${cheapest.name.bn} প্রায় ${saving} সস্তা, তবে প্রায় ${slower} বেশি লাগে।`
      : `${head} ${cheapest.name.en} is about ${saving} cheaper but takes about ${slower} longer.`
  }
  if (midOf(fastest.minutes) < midOf(p.minutes) - 10) {
    const extra = taka(midOf(fastest.fare) - midOf(p.fare), lang)
    const faster = minutesDiff(midOf(p.minutes) - midOf(fastest.minutes), lang)
    const fastNote =
      fastest.safety.level !== 'low'
        ? lang === 'bn'
          ? ', আর ঝুঁকিও বেশি'
          : ', with more safety risk'
        : ''
    return lang === 'bn'
      ? `${head} ${fastest.name.bn} প্রায় ${faster} দ্রুত, তবে প্রায় ${extra} বেশি খরচ${fastNote}।`
      : `${head} ${fastest.name.en} is about ${faster} faster but costs about ${extra} more${fastNote}.`
  }
  return head
}
