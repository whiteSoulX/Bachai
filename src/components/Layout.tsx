import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { BookmarkIcon, HomeIcon, InfoIcon, PlateIcon, RouteIcon } from './Icons'

export function Layout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useLang()
  return (
    <div className="shell" lang={lang === 'bn' ? 'bn' : 'en'}>
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label={t('appName')}>
          বাছাই
          {lang === 'en' && <span className="wordmark-latin">Bachai</span>}
        </Link>
        <div className="topbar-actions">
          <div className="langswitch" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'bn'} onClick={() => setLang('bn')}>
              বাং
            </button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              EN
            </button>
          </div>
          <Link to="/about" className="iconbtn" aria-label={t('navAbout')}>
            <InfoIcon />
          </Link>
        </div>
      </header>
      <main className="page">{children}</main>
      <nav className="tabbar" aria-label="Main">
        <NavLink to="/" end>
          <HomeIcon />
          <span>{t('navHome')}</span>
        </NavLink>
        <NavLink to="/travel">
          <RouteIcon />
          <span>{t('navTravel')}</span>
        </NavLink>
        <NavLink to="/food">
          <PlateIcon />
          <span>{t('navFood')}</span>
        </NavLink>
        <NavLink to="/saved">
          <BookmarkIcon />
          <span>{t('navSaved')}</span>
        </NavLink>
      </nav>
    </div>
  )
}
