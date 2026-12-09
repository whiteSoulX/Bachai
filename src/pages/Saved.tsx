import { useState } from 'react'
import { Link } from 'react-router-dom'
import { myReports } from '../lib/community'
import { num, useLang } from '../lib/i18n'
import { useSaved } from '../lib/saved'

export default function Saved() {
  const { t, pick, lang } = useLang()
  const { items, remove } = useSaved()
  const [reports] = useState(() => myReports())
  const sent = reports.filter((r) => r.sent).length
  const waiting = reports.length - sent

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

      <section className="my-reports" aria-labelledby="my-reports-title">
        <h2 id="my-reports-title">{t('myReportsTitle')}</h2>
        {reports.length === 0 ? (
          <p className="soft">{t('myReportsNone')}</p>
        ) : (
          <p className="my-reports-count">
            <span className="big-number">{num(reports.length, lang)}</span>
            <span>
              {num(sent, lang)} {t('myReportsSent')}
              {waiting > 0 && (
                <>
                  , {num(waiting, lang)} {t('myReportsWaiting')}
                </>
              )}
            </span>
          </p>
        )}
      </section>
    </div>
  )
}
