import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSaved } from '../lib/saved'

export default function Saved() {
  const { t, pick } = useLang()
  const { items, remove } = useSaved()

  return (
    <div className="mode">
      <h1 className="question question-small">{t('navSaved')}</h1>
      {items.length === 0 && <p className="empty">{t('emptySaved')}</p>}
      <ul className="saved-list">
        {items.map((item) => (
          <li key={item.id} className="saved-item">
            <div>
              <p className="saved-title">{pick(item.title)}</p>
              <p className="soft">{pick(item.detail)}</p>
            </div>
            <div className="saved-actions">
              <Link className="textbtn" to={item.href}>
                {t('open')}
              </Link>
              <button type="button" className="textbtn" onClick={() => remove(item.id)}>
                {t('remove')}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
