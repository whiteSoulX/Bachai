import { useRef, useState } from 'react'
import type { Text } from '../data/cities'
import { communityEnabled, looksOff, submitReport, validPrice, type ReportKind } from '../lib/community'
import { takaRange, useLang, type StringKey } from '../lib/i18n'
import { TagIcon } from './Icons'

interface Props {
  itemKey: string
  kind: ReportKind
  itemName: Text
  /** What the number means: one person, the whole ride, or one person's meal. */
  unit: 'person' | 'ride' | 'dish'
  /** Bachai's own estimate for one unit, used to catch typos. */
  expected: [number, number]
  onDone: (message: string) => void
}

const UNIT_KEY: Record<Props['unit'], StringKey> = {
  person: 'reportUnitPerson',
  ride: 'reportUnitRide',
  dish: 'reportUnitDish',
}

/** "Report price" button and the small form behind it. */
export function ReportPrice({ itemKey, kind, itemName, unit, expected, onDone }: Props) {
  const { t, pick, lang } = useLang()
  const dialog = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState('')
  const [warning, setWarning] = useState<'' | 'invalid' | 'off'>('')
  const [busy, setBusy] = useState(false)

  const open = () => {
    setValue('')
    setWarning('')
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  const send = async () => {
    // Accept Bangla digits too.
    const price = Number(value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim())
    if (!validPrice(price)) {
      setWarning('invalid')
      return
    }
    if (warning !== 'off' && looksOff(price, expected)) {
      setWarning('off')
      return
    }
    setBusy(true)
    const outcome = await submitReport({ item_key: itemKey, kind, price, lang })
    setBusy(false)
    close()
    onDone(outcome === 'sent' ? t('reportSent') : communityEnabled ? t('reportQueued') : t('reportQueuedOff'))
  }

  return (
    <>
      <button type="button" className="textbtn" onClick={open}>
        <TagIcon /> {t('reportPrice')}
      </button>
      <dialog ref={dialog} className="sheet" aria-labelledby={`${itemKey}-title`}>
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <h2 id={`${itemKey}-title`}>{t('reportTitle')}</h2>
          <p className="sheet-item">{pick(itemName)}</p>
          <label className="field-label" htmlFor={`${itemKey}-price`}>
            {t(UNIT_KEY[unit])} (৳)
          </label>
          <input
            id={`${itemKey}-price`}
            className="input input-big"
            inputMode="numeric"
            autoComplete="off"
            placeholder={takaRange(expected, lang)}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setWarning('')
            }}
          />
          {warning === 'invalid' && <p className="sheet-warn">{t('invalidPrice')}</p>}
          {warning === 'off' && <p className="sheet-warn">{t('reportCheck')}</p>}
          <p className="soft small">{t('reportWhy')}</p>
          <div className="sheet-actions">
            <button type="button" className="textbtn" onClick={close}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn" disabled={busy || value.trim() === ''}>
              {warning === 'off' ? t('sendAnyway') : t('send')}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
