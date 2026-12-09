import { useCallback, useEffect, useState } from 'react'

// Everything Bachai remembers stays in this browser (localStorage).
// Storage can be unavailable (private mode, some in-app browsers), so every
// read and write is wrapped and falls back to the default value.

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStored<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore: the app still works for this visit.
  }
}

/** useState that persists to localStorage and stays in sync across tabs. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readStored(key, fallback))

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) setValue(readStored(key, fallback))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
    // fallback is a constant default; key changes are handled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const update = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v
        writeStored(key, next)
        return next
      })
    },
    [key],
  )

  return [value, update]
}

export interface SavedItem {
  id: string
  kind: 'trip' | 'dish'
  title: { en: string; bn: string }
  detail: { en: string; bn: string }
  /** In-app link (hash route) that reopens the result. */
  href: string
  savedAt: string
}
