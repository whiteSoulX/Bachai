import { useStored, type SavedItem } from './storage'

export function useSaved() {
  const [items, setItems] = useStored<SavedItem[]>('bachai.saved', [])
  const isSaved = (id: string) => items.some((i) => i.id === id)
  const toggle = (item: Omit<SavedItem, 'savedAt'>) =>
    setItems((prev) =>
      prev.some((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...prev],
    )
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id))
  return { items, isSaved, toggle, remove }
}

export function useHidden(key: 'modes' | 'cityModes' | 'dishes') {
  const [hidden, setHidden] = useStored<string[]>(`bachai.hidden.${key}`, [])
  const hide = (id: string) => setHidden((prev) => (prev.includes(id) ? prev : [...prev, id]))
  const clear = () => setHidden([])
  return { hidden, hide, clear }
}

export interface RecentSearch {
  href: string
  label: { en: string; bn: string }
}

export function useRecent() {
  const [recent, setRecent] = useStored<RecentSearch[]>('bachai.recent', [])
  const push = (r: RecentSearch) =>
    setRecent((prev) => [r, ...prev.filter((p) => p.href !== r.href)].slice(0, 4))
  return { recent, push }
}
