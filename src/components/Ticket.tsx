import type { ReactNode } from 'react'

interface TicketProps {
  /** The main body: what the option is and how it compares. */
  children: ReactNode
  /** The tear-off stub: the price. */
  stub: ReactNode
  /** Actions under the body (save, hide, open). */
  actions?: ReactNode
  best?: boolean
  bestLabel?: string
  muted?: boolean
}

/**
 * Each option is drawn as a ticket: a body and a tear-off price stub,
 * joined by a perforation. The best pick carries a rubber stamp.
 */
export function Ticket({ children, stub, actions, best, bestLabel, muted }: TicketProps) {
  return (
    <article className={`ticket${best ? ' ticket-best' : ''}${muted ? ' ticket-muted' : ''}`}>
      <div className="ticket-body">
        {children}
        {actions && <div className="ticket-actions">{actions}</div>}
      </div>
      <div className="ticket-stub">{stub}</div>
      {best && bestLabel && (
        <div className="stamp" aria-label={bestLabel}>
          <span>{bestLabel}</span>
        </div>
      )}
    </article>
  )
}

export function WhyBars({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  return (
    <details className="why">
      <summary>{title}</summary>
      <dl>
        {rows.map((r) => (
          <div key={r.label} className="why-row">
            <dt>{r.label}</dt>
            <dd>
              <span className="why-track">
                <span className="why-fill" style={{ width: `${Math.round(r.value * 100)}%` }} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
