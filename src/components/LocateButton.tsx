import { useState } from 'react'
import { AREAS, type Area } from '../data/dhaka'
import { nearestArea } from '../lib/city'
import { useLang } from '../lib/i18n'
import { LocateIcon } from './Icons'

/**
 * Picks the nearest listed Dhaka area from the phone's location.
 * The position is used once, on the phone, and never stored or sent.
 */
export function LocateButton({ onArea, onMessage }: { onArea: (a: Area) => void; onMessage: (m: string) => void }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)

  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return null

  const locate = () => {
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false)
        const area = nearestArea(AREAS, { lat: pos.coords.latitude, lon: pos.coords.longitude })
        if (area) onArea(area)
        else onMessage(t('locationFar'))
      },
      () => {
        setBusy(false)
        onMessage(t('locationFailed'))
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  return (
    <button type="button" className="locate" onClick={locate} disabled={busy}>
      <LocateIcon /> {busy ? t('locating') : t('useLocation')}
    </button>
  )
}
