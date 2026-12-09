import { useState } from 'react'
import { Link } from 'react-router-dom'
import { findCity } from '../data/cities'
import { findArea } from '../data/dhaka'
import { mealForHour } from '../lib/food'
import { useLang } from '../lib/i18n'
import { useInstallPrompt } from '../lib/install'
import { useRecent } from '../lib/saved'
import { useStored } from '../lib/storage'

const POPULAR_CITY: [string, string][] = [
  ['mohammadpur', 'uttara'],
  ['mirpur', 'motijheel'],
  ['dhanmondi', 'gulshan'],
]
const POPULAR = ['coxsbazar', 'sylhet', 'chattogram', 'sreemangal']

export default function Home() {
  const { t, pick, lang } = useLang()
  const { recent } = useRecent()
  const [lastArea] = useStored('bachai.lastArea', 'dhanmondi')
  const [welcomed, setWelcomed] = useStored('bachai.welcomed', false)
  const [meal] = useState(() => mealForHour(new Date().getHours()))
  const { canInstall, install } = useInstallPrompt()

  return (
    <div className="home">
      <p className="tagline">{t('tagline')}</p>

      {!welcomed && (
        <section className="welcome" aria-labelledby="welcome-title">
          <h2 id="welcome-title">{t('welcomeTitle')}</h2>
          <ol>
            <li>{t('welcome1')}</li>
            <li>{t('welcome2')}</li>
            <li>{t('welcome3')}</li>
          </ol>
          <button type="button" className="btn" onClick={() => setWelcomed(true)}>
            {t('gotIt')}
          </button>
        </section>
      )}

      <Link to="/travel" className="ask ask-travel">
        <span className="ask-q">কিভাবে যাবো?</span>
        {lang === 'en' && <span className="ask-latin">{t('askTravel')}</span>}
        <span className="ask-hint">{t('travelHint')}</span>
      </Link>

      <Link to="/food" className="ask ask-food">
        <span className="ask-q">কী খাবো?</span>
        {lang === 'en' && <span className="ask-latin">{t('askFood')}</span>}
        <span className="ask-hint">{t('foodHint')}</span>
      </Link>

      <Link to={`/food?area=${lastArea}&meal=${meal}&preset=balanced`} className="decide">
        {t('decideLunch')}
        <span className="decide-meal">{t(meal)}</span>
      </Link>

      <section className="popular" aria-labelledby="popular-title">
        <h2 id="popular-title">{t('popular')}</h2>
        <div className="chips chips-scroll">
          {POPULAR_CITY.map(([a, b]) => {
            const x = findArea(a)
            const y = findArea(b)
            return x && y ? (
              <Link key={`${a}-${b}`} to={`/travel?scope=city&from=${a}&dest=${b}`} className="pill">
                {pick(x.name)} – {pick(y.name)}
              </Link>
            ) : null
          })}
          {POPULAR.map((id) => {
            const c = findCity(id)
            return c ? (
              <Link key={id} to={`/travel?to=${id}`} className="pill">
                {pick(c.name)}
              </Link>
            ) : null
          })}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="recent">
          <h2>{t('recent')}</h2>
          <ul>
            {recent.map((r) => (
              <li key={r.href}>
                <Link to={r.href}>{pick(r.label)}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {canInstall && (
        <section className="install">
          <div>
            <p className="install-title">{t('install')}</p>
            <p className="soft small">{t('installHint')}</p>
          </div>
          <button type="button" className="btn" onClick={install}>
            {t('installBtn')}
          </button>
        </section>
      )}
    </div>
  )
}
