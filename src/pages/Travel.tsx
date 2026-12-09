import { useSearchParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import CityTrip from './CityTrip'
import IntercityTrip from './IntercityTrip'

type Scope = 'city' | 'intercity'

/** Travel has two kinds of trip: across Dhaka (the default) and to another city. */
export default function Travel() {
  const { t, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const scope: Scope = params.get('scope') === 'intercity' || params.get('to') ? 'intercity' : 'city'

  const setScope = (next: Scope) => {
    if (next !== scope) setParams(new URLSearchParams({ scope: next }), { replace: true })
  }

  return (
    <div className="mode mode-travel">
      <h1 className="question">কিভাবে যাবো?</h1>
      {lang === 'en' && <p className="question-latin">{t('askTravel')}</p>}

      <div className="scope" role="group" aria-label={t('tripType')}>
        <button type="button" aria-pressed={scope === 'city'} onClick={() => setScope('city')}>
          {t('withinDhaka')}
        </button>
        <button type="button" aria-pressed={scope === 'intercity'} onClick={() => setScope('intercity')}>
          {t('outsideDhaka')}
        </button>
      </div>

      {scope === 'city' ? <CityTrip /> : <IntercityTrip />}
    </div>
  )
}
