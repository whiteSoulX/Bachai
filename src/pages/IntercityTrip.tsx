import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CITIES, findCity } from '../data/cities'
import { Field, Segmented, Stepper } from '../components/Controls'
import {
  BoatIcon,
  BookmarkIcon,
  BusIcon,
  HideIcon,
  ModeIcon,
  PhoneIcon,
  PinIcon,
  PlaneIcon,
  ShareIcon,
  TrainIcon,
} from '../components/Icons'
import { ReportPrice } from '../components/ReportPrice'
import { Ticket, WhyBars } from '../components/Ticket'
import { communityRange, intercityKey } from '../lib/community'
import { useCommunityPrices } from '../lib/useCommunity'
import { explainTravel } from '../lib/explain'
import { hoursRange, num, takaRange, useLang, type StringKey } from '../lib/i18n'
import { useHidden, useRecent, useSaved } from '../lib/saved'
import { shareLink } from '../lib/share'
import {
  estimateFare,
  rankTravel,
  travelOptions,
  type TimeOfDay,
  type TravelOption,
  type TravelPreset,
} from '../lib/travel'

const PRESETS: TravelPreset[] = ['balanced', 'cheapest', 'fastest', 'safest']
const TIMES: TimeOfDay[] = ['morning', 'day', 'night']
const SAFETY_KEY: Record<TravelOption['safety']['level'], StringKey> = {
  low: 'safetyLow',
  medium: 'safetyMedium',
  high: 'safetyHigh',
}

function directionsUrl(city: string, mode: TravelOption['mode']): string {
  const travelmode = mode.startsWith('bus') ? '&travelmode=driving' : mode.startsWith('train') ? '&travelmode=transit' : ''
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Dhaka, Bangladesh')}&destination=${encodeURIComponent(`${city}, Bangladesh`)}${travelmode}`
}

export default function IntercityTrip() {
  const { t, pick, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const { isSaved, toggle } = useSaved()
  const { hidden, hide, clear } = useHidden('modes')
  const { push } = useRecent()
  const [toast, setToast] = useState('')
  const [month] = useState(() => new Date().getMonth())
  const community = useCommunityPrices()

  const cityId = params.get('to') ?? ''
  const people = Math.min(6, Math.max(1, Number(params.get('people')) || 1))
  const time = (TIMES.includes(params.get('time') as TimeOfDay) ? params.get('time') : 'day') as TimeOfDay
  const preset = (PRESETS.includes(params.get('preset') as TravelPreset) ? params.get('preset') : 'balanced') as TravelPreset
  const budget = Number(params.get('budget')) || 0
  const city = findCity(cityId)

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.set('scope', 'intercity')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const chooseCity = (id: string) => {
    update('to', id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const result = useMemo(() => {
    if (!city) return null
    const all = travelOptions(city, people, time, month).map((o) => {
      const price = community[intercityKey(city.id, o.mode)]
      const real = communityRange(price, people)
      return real ? { ...o, fare: real, source: 'community' as const, reports: price.reports } : o
    })
    const visible = all.filter((o) => !hidden.includes(o.mode))
    const within = budget ? visible.filter((o) => o.fare[0] <= budget) : visible
    const over = budget ? visible.filter((o) => o.fare[0] > budget) : []
    const ranked = rankTravel(within.length ? within : visible, preset)
    return {
      ranked: within.length ? ranked : [],
      over: within.length ? over : rankTravel(visible, 'cheapest').map((r) => r.item).slice(0, 1),
      hiddenCount: all.length - visible.length,
      allOver: within.length === 0 && budget > 0,
    }
  }, [city, people, time, preset, budget, hidden, month, community])

  const query = params.toString()
  useEffect(() => {
    if (city) {
      push({
        href: `/travel?${query}`,
        label: { en: `Dhaka to ${city.name.en}`, bn: `ঢাকা থেকে ${city.name.bn}` },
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
    if (!city || !result) return
    const text = explainTravel(result.ranked, preset, lang)
    const outcome = await shareLink(`${t('appName')}: ${pick(city.name)}`, text, `/travel?${query}`)
    if (outcome === 'copied') flash(t('copied'))
    if (outcome === 'failed') flash(t('shareFailed'))
  }

  const groupLabel = people > 1 ? `${t('forGroup')}, ${num(people, lang)} ${t('peopleCount')}` : t('perPerson')

  return (
    <>
      {!city && (
        <section aria-labelledby="pick-title">
          <p id="pick-title" className="step-hint">
            {t('pickDestination')}
          </p>
          <div className="city-grid">
            {CITIES.map((c) => (
              <button key={c.id} type="button" className="city-card" onClick={() => chooseCity(c.id)}>
                <span className="city-name">{pick(c.name)}</span>
                <span className="city-meta">
                  {num(c.roadKm, lang)} {t('km')}
                </span>
                <span className="city-modes" aria-hidden="true">
                  <BusIcon />
                  {c.train && <TrainIcon />}
                  {c.launch && <BoatIcon />}
                  {c.flight && <PlaneIcon />}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {city && (
        <form className="panel panel-compact" onSubmit={(e) => e.preventDefault()}>
          <div className="route-bar">
            <p className="route-ends">
              <span>{t('dhaka')}</span>
              <span className="route-line" aria-hidden="true" />
              <strong>{pick(city.name)}</strong>
            </p>
            <button type="button" className="textbtn" onClick={() => chooseCity('')}>
              {t('change')}
            </button>
          </div>
          <div className="row-2">
            <Stepper
              label={t('people')}
              value={people}
              display={num(people, lang)}
              min={1}
              max={6}
              lessLabel={t('less')}
              moreLabel={t('more')}
              onChange={(n) => update('people', String(n))}
            />
            <Field label={t('budgetTotal')} htmlFor="budget">
              <input
                id="budget"
                className="input"
                type="number"
                inputMode="numeric"
                min={0}
                step={50}
                placeholder="৳"
                value={budget || ''}
                onChange={(e) => update('budget', e.target.value)}
              />
            </Field>
          </div>
          <Segmented
            scroll
            label={t('when')}
            value={time}
            onChange={(v) => update('time', v)}
            options={TIMES.map((v) => ({ value: v, label: t(v) }))}
          />
          <Segmented
            scroll
            label={t('priority')}
            value={preset}
            onChange={(v) => update('preset', v)}
            options={PRESETS.map((v) => ({ value: v, label: t(v) }))}
          />
        </form>
      )}

      {city && result && (
        <section className="results" aria-live="polite">
          <div className="results-head">
            <h2>{t('yourOptions')}</h2>
            <button type="button" className="textbtn" onClick={onShare}>
              <ShareIcon /> {t('share')}
            </button>
          </div>

          {result.allOver && <p className="notice">{t('allOver')}</p>}
          {!result.allOver && <p className="pick-note">{explainTravel(result.ranked, preset, lang)}</p>}
          {city.note && <p className="notice">{pick(city.note)}</p>}

          <div className="tickets">
            {result.ranked.map((r, i) => {
              const o = r.item
              const id = `trip:${city.id}:${o.mode}`
              const saved = isSaved(id)
              return (
                <Ticket
                  key={o.mode}
                  best={i === 0}
                  bestLabel={t('bestPick')}
                  stub={
                    <>
                      <span className="price">{takaRange(o.fare, lang)}</span>
                      <span className="stub-sub">{groupLabel}</span>
                      <span className="stub-sub">
                        {o.source === 'community' ? `${num(o.reports ?? 0, lang)} ${t('fromReports')}` : t('estimate')}
                      </span>
                    </>
                  }
                  actions={
                    <>
                      <ReportPrice
                        itemKey={intercityKey(city.id, o.mode)}
                        kind="intercity"
                        itemName={{ en: `${o.name.en}: Dhaka to ${city.name.en}`, bn: `${o.name.bn}: ঢাকা থেকে ${city.name.bn}` }}
                        unit="person"
                        expected={estimateFare(o.mode, city.roadKm)}
                        onDone={flash}
                      />
                      <button
                        type="button"
                        className="textbtn"
                        aria-pressed={saved}
                        onClick={() =>
                          toggle({
                            id,
                            kind: 'trip',
                            title: { en: `Dhaka to ${city.name.en}`, bn: `ঢাকা থেকে ${city.name.bn}` },
                            detail: { en: `${o.name.en}, ${takaRange(o.fare, 'en')}`, bn: `${o.name.bn}, ${takaRange(o.fare, 'bn')}` },
                            href: `/travel?${query}`,
                          })
                        }
                      >
                        <BookmarkIcon filled={saved} /> {saved ? t('saved') : t('save')}
                      </button>
                      <a className="textbtn" href={directionsUrl(city.name.en, o.mode)} target="_blank" rel="noreferrer">
                        <PinIcon /> {t('directions')}
                      </a>
                      <button
                        type="button"
                        className="textbtn iconbtn-small"
                        aria-label={`${t('hide')}: ${pick(o.name)}`}
                        title={t('hide')}
                        onClick={() => hide(o.mode)}
                      >
                        <HideIcon />
                      </button>
                    </>
                  }
                >
                  <h3 className="ticket-title">
                    <ModeIcon mode={o.mode} className="mode-icon" />
                    {pick(o.name)}
                  </h3>
                  <p className="ticket-line">
                    {hoursRange(o.hours, lang)} <span className="soft">{t('doorToDoor')}</span>
                  </p>
                  <p className="ticket-line">
                    <span className={`level level-${o.safety.level}`}>{t(SAFETY_KEY[o.safety.level])}</span>
                    <span className="comfort" aria-label={`${t('comfort')} ${o.comfort}/5`}>
                      {t('comfort')}{' '}
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`dot${o.comfort >= n ? ' on' : o.comfort >= n - 0.5 ? ' half' : ''}`} />
                      ))}
                    </span>
                  </p>
                  {o.note && <p className="ticket-note">{pick(o.note)}</p>}
                  {o.safety.tips.length > 0 && (
                    <ul className="tips">
                      {o.safety.tips.map((tip) => (
                        <li key={tip.en}>{pick(tip)}</li>
                      ))}
                    </ul>
                  )}
                  {i === 0 && (
                    <WhyBars
                      title={t('why')}
                      rows={[
                        { label: t('scoreCost'), value: r.factors.cost },
                        { label: t('scoreTime'), value: r.factors.time },
                        { label: t('scoreSafety'), value: r.factors.safety },
                        { label: t('scoreComfort'), value: r.factors.comfort },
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
                {result.over.map((o) => (
                  <Ticket
                    key={o.mode}
                    muted
                    stub={<span className="price">{takaRange(o.fare, lang)}</span>}
                  >
                    <h3 className="ticket-title">
                      <ModeIcon mode={o.mode} className="mode-icon" />
                      {pick(o.name)}
                    </h3>
                    <p className="ticket-line">{hoursRange(o.hours, lang)}</p>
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

          <p className="soft small">{t('estimateNote')}</p>
          <a className="emergency" href="tel:999">
            <PhoneIcon /> {t('emergency')}
          </a>
        </section>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  )
}
