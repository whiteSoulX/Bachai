import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AREAS, findArea } from '../data/dhaka'
import { Field, Segmented, Stepper } from '../components/Controls'
import { BookmarkIcon, CityModeIcon, HideIcon, PhoneIcon, PinIcon, ShareIcon, SwapIcon } from '../components/Icons'
import { LocateButton } from '../components/LocateButton'
import { ReportPrice } from '../components/ReportPrice'
import { Ticket, WhyBars } from '../components/Ticket'
import { cityKey, communityRange, lookupCity } from '../lib/community'
import { useCommunityPrices } from '../lib/useCommunity'
import { cityOptions, rankCity, timeBandForHour, type CityOption, type Leg, type TimeBand } from '../lib/city'
import { explainCity } from '../lib/explain'
import { minutesRange, num, taka, takaRange, useLang, type Lang, type StringKey } from '../lib/i18n'
import { useHidden, useRecent, useSaved } from '../lib/saved'
import { shareLink } from '../lib/share'
import { useStored } from '../lib/storage'
import type { TravelPreset } from '../lib/travel'

const PRESETS: TravelPreset[] = ['balanced', 'cheapest', 'fastest', 'safest']
const BANDS: TimeBand[] = ['peak', 'normal', 'night']
const BAND_KEY: Record<TimeBand, StringKey> = { peak: 'rushHour', normal: 'normalHours', night: 'lateNight' }
const SAFETY_KEY: Record<CityOption['safety']['level'], StringKey> = {
  low: 'safetyLow',
  medium: 'safetyMedium',
  high: 'safetyHigh',
}

const VEHICLE_WORD: Partial<Record<CityOption['mode'], { en: [string, string]; bn: string }>> = {
  rickshaw: { en: ['rickshaw', 'rickshaws'], bn: 'টি রিকশা' },
  cng: { en: ['CNG', 'CNGs'], bn: 'টি সিএনজি' },
  bike: { en: ['bike', 'bikes'], bn: 'টি বাইক' },
  car: { en: ['car', 'cars'], bn: 'টি গাড়ি' },
}

function vehiclesText(o: CityOption, lang: Lang): string | null {
  const w = VEHICLE_WORD[o.mode]
  if (!w || !o.vehicles || o.vehicles < 2) return null
  return lang === 'bn'
    ? `${num(o.vehicles, lang)}${w.bn} লাগবে, ভাড়া সবগুলোর মোট।`
    : `Needs ${o.vehicles} ${w.en[1]}; the fare is the total for all.`
}

function meterText(o: CityOption, lang: Lang): string | null {
  if (o.mode !== 'cng' || !o.meterFare) return null
  return lang === 'bn'
    ? `সরকারি মিটারে প্রায় ${taka(o.meterFare, lang)}। চালকেরা প্রায়ই বেশি চান, তাই ওঠার আগে ভাড়া ঠিক করে নিন।`
    : `About ${taka(o.meterFare, lang)} on the official meter. Drivers often ask more, so agree the fare before you get in.`
}

function legText(leg: Leg, lang: Lang, t: (k: StringKey) => string): string {
  const km = `${num(Math.round(leg.km * 10) / 10, lang)} ${t('km')}`
  if (leg.mode === 'metro' && leg.fromStation && leg.toStation) {
    const stops = `${num(leg.stops ?? 0, lang)} ${t('stops')}`
    return lang === 'bn'
      ? `মেট্রো: ${leg.fromStation.bn} থেকে ${leg.toStation.bn}, ${stops}, ${takaRange(leg.fare, lang)}`
      : `Metro: ${leg.fromStation.en} to ${leg.toStation.en}, ${stops}, ${takaRange(leg.fare, lang)}`
  }
  const names: Record<string, { en: string; bn: string }> = {
    walk: { en: 'Walk', bn: 'হেঁটে' },
    rickshaw: { en: 'Rickshaw', bn: 'রিকশা' },
    cng: { en: 'CNG', bn: 'সিএনজি' },
  }
  const name = names[leg.mode]?.[lang] ?? leg.mode
  const cost = leg.fare[1] === 0 ? '' : `, ${takaRange(leg.fare, lang)}`
  return `${name}, ${km}${cost}, ${minutesRange(leg.minutes, lang)}`
}

function directionsUrl(from: string, to: string, mode: CityOption['mode']): string {
  const travelmode = mode === 'walk' ? 'walking' : mode === 'metro' || mode === 'bus' ? 'transit' : 'driving'
  const q = (s: string) => encodeURIComponent(`${s}, Dhaka, Bangladesh`)
  return `https://www.google.com/maps/dir/?api=1&origin=${q(from)}&destination=${q(to)}&travelmode=${travelmode}`
}

export default function CityTrip() {
  const { t, pick, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const { isSaved, toggle } = useSaved()
  const { hidden, hide, clear } = useHidden('cityModes')
  const { push } = useRecent()
  const [homeArea, setHomeArea] = useStored('bachai.cityFrom', 'mohammadpur')
  const [toast, setToast] = useState('')
  const [defaultBand] = useState(() => timeBandForHour(new Date().getHours()))
  const community = useCommunityPrices()

  const from = findArea(params.get('from')) ?? findArea(homeArea) ?? AREAS[0]
  const dest = findArea(params.get('dest'))
  const band = (BANDS.includes(params.get('band') as TimeBand) ? params.get('band') : defaultBand) as TimeBand
  const preset = (PRESETS.includes(params.get('preset') as TravelPreset) ? params.get('preset') : 'balanced') as TravelPreset
  const people = Math.min(6, Math.max(1, Number(params.get('people')) || 1))

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    next.set('scope', 'city')
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }

  const swap = () => {
    if (dest) update({ from: dest.id, dest: from.id })
  }

  const result = useMemo(() => {
    if (!dest || dest.id === from.id) return null
    const all = cityOptions(from, dest, band, people).map((o) => {
      // Units: vehicles for rickshaw, CNG, bike and car; people for bus, Metro and walking.
      const units = o.vehicles ?? people
      const estimate: [number, number] = [Math.round(o.fare[0] / units), Math.round(o.fare[1] / units)]
      const real = communityRange(lookupCity(community, from.id, dest.id, o.id), units)
      const reports = lookupCity(community, from.id, dest.id, o.id)?.reports
      return { option: real ? { ...o, fare: real, source: 'community' as const, reports } : o, estimate }
    })
    const estimates = Object.fromEntries(all.map((x) => [x.option.id, x.estimate]))
    const visible = all.map((x) => x.option).filter((o) => !hidden.includes(o.id))
    return { ranked: rankCity(visible, preset), hiddenCount: all.length - visible.length, estimates }
  }, [from, dest, band, people, preset, hidden, community])

  const query = params.toString()
  useEffect(() => {
    setHomeArea(from.id)
    if (dest && dest.id !== from.id) {
      push({
        href: `/travel?${query}`,
        label: { en: `${from.name.en} to ${dest.name.en}`, bn: `${from.name.bn} থেকে ${dest.name.bn}` },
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
    if (!dest || !result) return
    const text = explainCity(result.ranked, preset, lang)
    const outcome = await shareLink(`${t('appName')}: ${pick(from.name)} – ${pick(dest.name)}`, text, `/travel?${query}`)
    if (outcome === 'copied') flash(t('copied'))
    if (outcome === 'failed') flash(t('shareFailed'))
  }

  const areaOptions = AREAS.map((a) => (
    <option key={a.id} value={a.id}>
      {pick(a.name)}
    </option>
  ))

  return (
    <>
      <form className="panel panel-compact" onSubmit={(e) => e.preventDefault()}>
        <div className="fromto">
          <Field
            label={t('from')}
            htmlFor="city-from"
            action={<LocateButton onArea={(a) => update({ from: a.id })} onMessage={flash} />}
          >
            <select id="city-from" className="input" value={from.id} onChange={(e) => update({ from: e.target.value })}>
              {areaOptions}
            </select>
          </Field>
          <button type="button" className="swapbtn" aria-label={t('swap')} title={t('swap')} onClick={swap} disabled={!dest}>
            <SwapIcon />
          </button>
          <Field label={t('to')} htmlFor="city-to">
            <select id="city-to" className="input" value={dest?.id ?? ''} onChange={(e) => update({ dest: e.target.value })}>
              <option value="">…</option>
              {areaOptions}
            </select>
          </Field>
        </div>
        <Stepper
          label={t('people')}
          value={people}
          display={num(people, lang)}
          min={1}
          max={6}
          lessLabel={t('less')}
          moreLabel={t('more')}
          onChange={(n) => update({ people: String(n) })}
        />
        <Segmented
          scroll
          label={t('when')}
          value={band}
          onChange={(v) => update({ band: v })}
          options={BANDS.map((v) => ({ value: v, label: t(BAND_KEY[v]) }))}
        />
        <Segmented
          scroll
          label={t('priority')}
          value={preset}
          onChange={(v) => update({ preset: v })}
          options={PRESETS.map((v) => ({ value: v, label: t(v) }))}
        />
      </form>

      {!dest && <p className="empty">{t('chooseArea')}</p>}
      {dest && dest.id === from.id && <p className="notice">{t('sameArea')}</p>}

      {dest && result && (
        <section className="results" aria-live="polite">
          <div className="results-head">
            <h2>{t('yourOptions')}</h2>
            <button type="button" className="textbtn" onClick={onShare}>
              <ShareIcon /> {t('share')}
            </button>
          </div>

          <p className="pick-note">{explainCity(result.ranked, preset, lang)}</p>
          {band === 'night' && <p className="notice">{t('metroNight')}</p>}

          <div className="tickets">
            {result.ranked.map((r, i) => {
              const o = r.item
              const id = `city:${from.id}:${dest.id}:${o.id}`
              const saved = isSaved(id)
              const extra = [vehiclesText(o, lang), meterText(o, lang), o.note ? pick(o.note) : null].filter(Boolean)
              return (
                <Ticket
                  key={o.id}
                  best={i === 0}
                  bestLabel={t('bestPick')}
                  stub={
                    <>
                      <span className="price">{o.fare[1] === 0 ? (lang === 'bn' ? 'বিনা খরচে' : 'Free') : takaRange(o.fare, lang)}</span>
                      <span className="stub-sub">{people > 1 ? `${t('forGroup')}, ${num(people, lang)} ${t('peopleCount')}` : t('perPerson')}</span>
                      <span className="stub-sub">
                        {o.source === 'community' ? `${num(o.reports ?? 0, lang)} ${t('fromReports')}` : t('estimate')}
                      </span>
                    </>
                  }
                  actions={
                    <>
                      <ReportPrice
                        itemKey={cityKey(from.id, dest.id, o.id)}
                        kind="city"
                        itemName={{
                          en: `${o.name.en}: ${from.name.en} to ${dest.name.en}`,
                          bn: `${o.name.bn}: ${from.name.bn} থেকে ${dest.name.bn}`,
                        }}
                        unit={o.vehicles ? 'ride' : 'person'}
                        expected={result.estimates[o.id]}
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
                            title: { en: `${from.name.en} to ${dest.name.en}`, bn: `${from.name.bn} থেকে ${dest.name.bn}` },
                            detail: { en: `${o.name.en}, ${takaRange(o.fare, 'en')}`, bn: `${o.name.bn}, ${takaRange(o.fare, 'bn')}` },
                            href: `/travel?${query}`,
                          })
                        }
                      >
                        <BookmarkIcon filled={saved} /> {saved ? t('saved') : t('save')}
                      </button>
                      <a className="textbtn" href={directionsUrl(from.name.en, dest.name.en, o.mode)} target="_blank" rel="noreferrer">
                        <PinIcon /> {t('directions')}
                      </a>
                      <button
                        type="button"
                        className="textbtn iconbtn-small"
                        aria-label={`${t('hide')}: ${pick(o.name)}`}
                        title={t('hide')}
                        onClick={() => hide(o.id)}
                      >
                        <HideIcon />
                      </button>
                    </>
                  }
                >
                  <h3 className="ticket-title">
                    <CityModeIcon mode={o.mode} className="mode-icon" />
                    {pick(o.name)}
                  </h3>
                  <p className="ticket-line">
                    {minutesRange(o.minutes, lang)} <span className="soft">{t('doorToDoor')}</span>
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
                  {o.legs && (
                    <ol className="legs">
                      {o.legs.map((leg, j) => (
                        <li key={j} className={`leg leg-${leg.mode}`}>
                          <CityModeIcon mode={leg.mode} className="leg-icon" />
                          <span>{legText(leg, lang, t)}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {extra.map((x) => (
                    <p key={x} className="ticket-note">
                      {x}
                    </p>
                  ))}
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

          {result.hiddenCount > 0 && (
            <p className="soft small">
              {num(result.hiddenCount, lang)} {t('hiddenCount')}.{' '}
              <button type="button" className="linkbtn" onClick={clear}>
                {t('showHidden')}
              </button>
            </p>
          )}
          <p className="soft small">{t('areaNote')}</p>
          <p className="soft small">{t('estimateNote')}</p>
          <a className="emergency" href="tel:999">
            <PhoneIcon /> {t('emergency')}
          </a>
        </section>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  )
}
