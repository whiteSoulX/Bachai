import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mealForHour } from '../lib/food'
import { useLang } from '../lib/i18n'
import { useRecent } from '../lib/saved'
import { useStored } from '../lib/storage'

export default function Home() {
  const { t, pick, lang } = useLang()
  const { recent } = useRecent()
  const [lastArea] = useStored('bachai.lastArea', 'dhanmondi')
  const [meal] = useState(() => mealForHour(new Date().getHours()))

  return (
    <div className="home">
      <p className="tagline">{t('tagline')}</p>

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
    </div>
  )
}
