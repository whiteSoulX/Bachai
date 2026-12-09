import type { ReactNode } from 'react'

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  /** One swipeable row instead of wrapping lines (saves height on phones). */
  scroll?: boolean
}

/** A row of mutually exclusive choices (radio buttons styled as chips). */
export function Segmented<T extends string>({ label, value, options, onChange, scroll }: SegmentedProps<T>) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className={`chips${scroll ? ' chips-scroll' : ''}`}>
        {options.map((o) => (
          <label key={o.value} className="chip">
            <input
              type="radio"
              name={label}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface ToggleChipProps {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}

export function ToggleChip({ checked, onChange, children }: ToggleChipProps) {
  return (
    <label className="chip">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

export function Field({
  label,
  htmlFor,
  action,
  children,
}: {
  label: string
  htmlFor: string
  /** A small button beside the label, such as "Use my location". */
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="field">
      <div className="field-head">
        <label className="field-label" htmlFor={htmlFor}>
          {label}
        </label>
        {action}
      </div>
      {children}
    </div>
  )
}

interface StepperProps {
  label: string
  value: number
  display: string
  min: number
  max: number
  lessLabel: string
  moreLabel: string
  onChange: (v: number) => void
}

/** − value + control for small counts such as the number of travellers. */
export function Stepper({ label, value, display, min, max, lessLabel, moreLabel, onChange }: StepperProps) {
  return (
    <div className="field">
      <span className="field-label" id={`${label}-label`}>
        {label}
      </span>
      <div className="stepper" role="group" aria-labelledby={`${label}-label`}>
        <button
          type="button"
          aria-label={lessLabel}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </button>
        <output aria-live="polite">{display}</output>
        <button
          type="button"
          aria-label={moreLabel}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          +
        </button>
      </div>
    </div>
  )
}
