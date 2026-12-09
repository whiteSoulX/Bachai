// Community prices (Phase 2): people report what they actually paid, a
// moderator approves reports in Supabase, and items with at least 3 approved
// reports show the middle half of those prices instead of Bachai's estimate.
//
// The app talks to Supabase's REST API with plain fetch (no extra package).
// It only ever uses the PUBLISHABLE key, which is safe in a browser: the
// database's row-level security lets that key add pending reports and read
// the approved summary, nothing else. The URL and key are injected at build
// time from GitHub Actions variables; without them, reports wait on the phone.

import { readStored, writeStored } from './storage'

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? ''

export const communityEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY)

export type ReportKind = 'city' | 'intercity' | 'dish'

export interface PriceReport {
  item_key: string
  kind: ReportKind
  /** BDT for one person, or for the whole ride on rickshaw, CNG, bike and car. */
  price: number
  lang: 'bn' | 'en'
}

export interface CommunityPrice {
  item_key: string
  reports: number
  median: number
  p25: number
  p75: number
}

export type CommunityMap = Record<string, CommunityPrice>

// ---------- Item keys ----------

export const cityKey = (from: string, to: string, option: string) => `city:${from}:${to}:${option}`
export const intercityKey = (city: string, mode: string) => `intercity:${city}:${mode}`
export const dishKey = (dish: string) => `dish:${dish}`

/** Fares are about the same in both directions, so a city trip falls back to the reverse trip's reports. */
export function lookupCity(map: CommunityMap, from: string, to: string, option: string): CommunityPrice | undefined {
  return map[cityKey(from, to, option)] ?? map[cityKey(to, from, option)]
}

/** At least this many approved reports before a community price replaces the estimate. */
export const MIN_REPORTS = 3

/**
 * Community fare range for `units` people or vehicles, or null when there
 * aren't enough approved reports.
 */
export function communityRange(price: CommunityPrice | undefined, units: number): [number, number] | null {
  if (!price || price.reports < MIN_REPORTS) return null
  return [price.p25 * units, price.p75 * units]
}

/** A reported price far outside the expected range is probably a typo. */
export function looksOff(price: number, expected: [number, number]): boolean {
  if (expected[1] === 0) return price > 0
  return price < expected[0] * 0.3 || price > expected[1] * 3
}

export function validPrice(price: number): boolean {
  return Number.isInteger(price) && price >= 1 && price <= 50000
}

// ---------- Device code, queue and history ----------

/** A random code, made on this phone, so the database can limit spam. Not linked to any person. */
export function deviceId(): string {
  let id = readStored<string>('bachai.device', '')
  if (!id) {
    id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0
            return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
          })
    writeStored('bachai.device', id)
  }
  return id
}

const QUEUE_KEY = 'bachai.reportQueue'
const HISTORY_KEY = 'bachai.myReports'

export interface MyReport extends PriceReport {
  at: string
  sent: boolean
}

export function myReports(): MyReport[] {
  return readStored<MyReport[]>(HISTORY_KEY, [])
}

function remember(report: PriceReport, sent: boolean) {
  const history = myReports()
  history.unshift({ ...report, at: new Date().toISOString(), sent })
  writeStored(HISTORY_KEY, history.slice(0, 200))
}

function markSent(count: number) {
  const history = myReports()
  let left = count
  for (let i = history.length - 1; i >= 0 && left > 0; i--) {
    if (!history[i].sent) {
      history[i].sent = true
      left--
    }
  }
  writeStored(HISTORY_KEY, history)
}

async function post(reports: PriceReport[]): Promise<boolean> {
  if (!communityEnabled || reports.length === 0) return false
  try {
    const device = deviceId()
    const res = await fetch(`${SUPABASE_URL}/rest/v1/price_reports`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(reports.map((r) => ({ ...r, device_id: device }))),
    })
    return res.ok
  } catch {
    return false
  }
}

/** Send a report now, or keep it on the phone until it can be sent. */
export async function submitReport(report: PriceReport): Promise<'sent' | 'queued'> {
  const ok = await post([report])
  remember(report, ok)
  if (!ok) {
    const queue = readStored<PriceReport[]>(QUEUE_KEY, [])
    queue.push(report)
    writeStored(QUEUE_KEY, queue.slice(-100))
  }
  return ok ? 'sent' : 'queued'
}

/** Try again to send reports kept on the phone. */
export async function flushQueue(): Promise<number> {
  const queue = readStored<PriceReport[]>(QUEUE_KEY, [])
  if (queue.length === 0 || !communityEnabled) return 0
  const ok = await post(queue)
  if (!ok) return 0
  writeStored(QUEUE_KEY, [])
  markSent(queue.length)
  return queue.length
}

// ---------- Approved summary ----------

const CACHE_KEY = 'bachai.communityPrices'
const CACHE_HOURS = 6

interface Cache {
  at: number
  rows: CommunityPrice[]
}

export function toMap(rows: CommunityPrice[]): CommunityMap {
  const map: CommunityMap = {}
  for (const r of rows) map[r.item_key] = r
  return map
}

export function cachedCommunity(): CommunityMap {
  return toMap(readStored<Cache>(CACHE_KEY, { at: 0, rows: [] }).rows)
}

/** Approved community prices, refreshed at most every 6 hours. */
export async function refreshCommunity(force = false): Promise<CommunityMap | null> {
  if (!communityEnabled) return null
  const cache = readStored<Cache>(CACHE_KEY, { at: 0, rows: [] })
  if (!force && Date.now() - cache.at < CACHE_HOURS * 3600_000) return toMap(cache.rows)
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/community_prices?select=item_key,reports,median,p25,p75`, {
      headers: { apikey: SUPABASE_KEY },
    })
    if (!res.ok) return null
    const rows = (await res.json()) as CommunityPrice[]
    writeStored<Cache>(CACHE_KEY, { at: Date.now(), rows })
    return toMap(rows)
  } catch {
    return null
  }
}
