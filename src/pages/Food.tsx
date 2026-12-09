import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AREAS, DISHES, findArea, type Meal } from '../data/dishes'
import { Field, Segmented, ToggleChip } from '../components/Controls'
import { BookmarkIcon, HideIcon, PinIcon, ShareIcon } from '../components/Icons'
import { LocateButton } from '../components/LocateButton'
import { ReportPrice } from '../components/ReportPrice'
import { Ticket, WhyBars } from '../components/Ticket'
import { communityRange, dishKey } from '../lib/community'
import { useCommunityPrices } from '../lib/useCommunity'
import { explainFood } from '../lib/explain'
import {
  candidateDishes,
  healthReason,
  mapsSearchUrl,
  mealForHour,
  rankFood,
  type FoodPrefs,
  type FoodPreset,
} from '../lib/food'
import { num, takaRange, useLang } from '../lib/i18n'
import { useHidden, useRecent, useSaved } from '../lib/saved'
import { shareLink } from '../lib/share'
import { useStored } from '../lib/storage'

const MEALS: Meal[] = ['breakfast', 'lunch', 'snacks', 'dinner']
const PRESETS: FoodPreset[] = ['balanced', 'cheapest', 'healthiest']
const PREF_KEYS: (keyof FoodPrefs)[] = ['vegetarian', 'noBeef', 'light', 'spicy', 'sweet']

export default function Food() {
  const { t, pick, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const { isSaved, toggle } = useSaved()
  const { hidden, hide, clear } = useHidden('dishes')
  const { push } = useRecent()
  const [lastArea, setLastArea] = useStored('bachai.lastArea', 'dhanmondi')
  const [toast, setToast] = useState('')
  const [hour] = useState(() => new Date().getHours())
  const community = useCommunityPrices()

  const area = findArea(params.get('area')) ?? findArea(lastArea) ?? AREAS[0]
  const mealParam = params.get('meal') as Meal | null
  const meal: Meal = mealParam && MEALS.includes(mealParam) ? mealParam : mealForHour(hour)
  const preset = (PRESETS.includes(params.get('preset') as FoodPreset) ? params.get('preset') : 'balanced') as FoodPreset
  const budget = Math.min(1000, Math.max(30, Number(params.get('budget')) || 300))
  const prefsKey = params.get('prefs') ?? ''
  const prefList = prefsKey.split(',').filter(Boolean)
  const prefs: FoodPrefs = {
    vegetarian: prefList.includes('vegetarian'),
    noBeef: prefList.includes('noBeef'),
    light: prefList.includes('light'),
    spicy: prefList.includes('spicy'),
    sweet: prefList.includes('sweet'),
  }

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const setPref = (key: keyof FoodPrefs, on: boolean) => {
    const next = PREF_KEYS.filter((k) => (k === key ? on : prefs[k]))
    update('prefs', next.join(','))
  }

  const result = useMemo(() => {
    const withCommunity = DISHES.map((d) => {
      const price = community[dishKey(d.id)]
      const real = communityRange(price, 1)
      return real ? { ...d, price: real, source: 'community' as const, reports: price.reports } : d
    })
    const all = candidateDishes(withCommunity, meal, prefs, [])
    const visible = all.filter((d) => !hidden.includes(d.id))
    const within = visible.filter((d) => d.price[0] <= budget)
    const over = visible.filter((d) => d.price[0] > budget)
    return {
      ranked: rankFood(within, prefs, preset).slice(0, 6),
      over: over.sort((a, b) => a.price[0] - b.price[0]).slice(0, 3),
      hiddenCount: all.length - visible.length,
    }
    // prefs is derived from the URL string, so its parts are the real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meal, preset, budget, prefsKey, hidden, community])

  const query = params.toString()
  useEffect(() => {
    setLastArea(area.id)
    if (params.get('area')) {
      push({
        href: `/food?${query}`,
        label: { en: `Food in ${area.name.en}`, bn: `${area.name.bn}-এ খাবার` },
      })
    }
    // Record each distinct search once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const flash = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2200)
  }

  const onShare = async () => {
    const text = explainFood(result.ranked, lang)
    const outcome = await shareLink(`${t('appName')}: ${pick(area.name)}`, text, `/food?${query}`)
    if (outcome === 'copied') flash(t('copied'))
    if (outcome === 'failed') flash(t('shareFailed'))
  }

  return (
    <div className="mode mode-food">
      <h1 className="question">কী খাবো?</h1>
      {lang === 'en' && <p className="question-latin">{t('askFood')}</p>}

      <form className="panel panel-compact" onSubmit={(e) => e.preventDefault()}>
        <div className="row-stack">
          <Field
            label={t('area')}
            htmlFor="area"
            action={<LocateButton onArea={(a) => update('area', a.id)} onMessage={flash} />}
          >
            <select id="area" className="input" value={area.id} onChange={(e) => update('area', e.target.value)}>
              {AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {pick(a.name)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`${t('budgetPerPerson')}: ৳${num(budget, lang)}`} htmlFor="budget">
            <input
              id="budget"
              className="range"
              type="range"
              min={30}
              max={1000}
              step={10}
              value={budget}
              onChange={(e) => update('budget', e.target.value)}
            />
            <div className="quick" role="group" aria-label={t('quickBudget')}>
              {[100, 200, 300, 500].map((b) => (
                <button key={b} type="button" aria-pressed={budget === b} onClick={() => update('budget', String(b))}>
                  ৳{num(b, lang)}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <Segmented
          scroll
          label={t('meal')}
          value={meal}
          onChange={(v) => update('meal', v)}
          options={MEALS.map((v) => ({ value: v, label: t(v) }))}
        />
        <fieldset className="field">
          <legend>{t('prefs')}</legend>
          <div className="chips chips-scroll">
            {PREF_KEYS.map((k) => (
              <ToggleChip key={k} checked={prefs[k]} onChange={(on) => setPref(k, on)}>
                {t(k)}
              </ToggleChip>
            ))}
          </div>
        </fieldset>
        <Segmented
          scroll
          label={t('priority')}
          value={preset}
          onChange={(v) => update('preset', v)}
          options={PRESETS.map((v) => ({ value: v, label: t(v) }))}
        />
      </form>

      <section className="results" aria-live="polite">
        <div className="results-head">
          <h2>
            {pick(area.name)}, {t(meal)}
          </h2>
          <button type="button" className="textbtn" onClick={onShare}>
            <ShareIcon /> {t('share')}
          </button>
        </div>

        {result.ranked.length === 0 && <p className="notice">{t('noFood')}</p>}
        {result.ranked.length > 0 && <p className="pick-note">{explainFood(result.ranked, lang)}</p>}

        <div className="tickets">
          {result.ranked.map((r, i) => {
            const o = r.item
            const id = `dish:${o.dish.id}`
            const saved = isSaved(id)
            const reason = healthReason(o.dish.tags)
            return (
              <Ticket
                key={o.dish.id}
                best={i === 0}
                bestLabel={t('bestPick')}
                stub={
                  <>
                    <span className="price">{takaRange(o.dish.price, lang)}</span>
                    <span className="stub-sub">{t('perPerson')}</span>
                    <span className="stub-sub">
                      {o.dish.source === 'community' ? `${num(o.dish.reports ?? 0, lang)} ${t('fromReports')}` : t('estimate')}
                    </span>
                  </>
                }
                actions={
                  <>
                    <a className="textbtn" href={mapsSearchUrl(o.dish.query, area.name.en)} target="_blank" rel="noreferrer">
                      <PinIcon /> {t('findNearby')}
                    </a>
                    <ReportPrice
                      itemKey={dishKey(o.dish.id)}
                      kind="dish"
                      itemName={o.dish.name}
                      unit="dish"
                      expected={DISHES.find((d) => d.id === o.dish.id)?.price ?? o.dish.price}
                      onDone={flash}
                    />
                    <button
                      type="button"
                      className="textbtn"
                      aria-pressed={saved}
                      onClick={() =>
                        toggle({
                          id,
                          kind: 'dish',
                          title: o.dish.name,
                          detail: {
                            en: `${takaRange(o.dish.price, 'en')}, grade ${o.grade}`,
                            bn: `${takaRange(o.dish.price, 'bn')}, গ্রেড ${o.grade}`,
                          },
                          href: `/food?${query}`,
                        })
                      }
                    >
                      <BookmarkIcon filled={saved} /> {saved ? t('saved') : t('save')}
                    </button>
                    <button
                      type="button"
                      className="textbtn iconbtn-small"
                      aria-label={`${t('hide')}: ${pick(o.dish.name)}`}
                      title={t('hide')}
                      onClick={() => hide(o.dish.id)}
                    >
                      <HideIcon />
                    </button>
                  </>
                }
              >
                <h3 className="ticket-title">
                  <span className={`grade grade-${o.grade}`} aria-label={`${t('scoreHealth')} ${o.grade}`}>
                    {o.grade}
                  </span>
                  {pick(o.dish.name)}
                </h3>
                {reason.good.length > 0 && (
                  <p className="ticket-line good">+ {reason.good.map(pick).join(', ')}</p>
                )}
                {reason.bad.length > 0 && <p className="ticket-line bad">− {reason.bad.map(pick).join(', ')}</p>}
                {i === 0 && (
                  <WhyBars
                    title={t('why')}
                    rows={[
                      { label: t('scoreCost'), value: r.factors.cost },
                      { label: t('scoreHealth'), value: r.factors.health },
                      { label: t('scoreFit'), value: r.factors.fit },
                    ]}
                  />
                )}
              </Ticket>
            )
          })}
        </div>

        {result.over.length > 0 && (
          <>
            <h3 className="group-label">{t('overBudget')}</h3>
            <div className="tickets">
              {result.over.map((dish) => (
                <Ticket key={dish.id} muted stub={<span className="price">{takaRange(dish.price, lang)}</span>}>
                  <h3 className="ticket-title">{pick(dish.name)}</h3>
                </Ticket>
              ))}
            </div>
          </>
        )}

        {result.hiddenCount > 0 && (
          <p className="soft small">
            {num(result.hiddenCount, lang)} {t('hiddenCount')}.{' '}
            <button type="button" className="linkbtn" onClick={clear}>
              {t('showHidden')}
            </button>
          </p>
        )}
        <p className="soft small">{t('healthNote')}</p>
        <p className="soft small">{t('estimateNote')}</p>
      </section>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
