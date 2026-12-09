import { useEffect, useState } from 'react'
import { cachedCommunity, communityEnabled, flushQueue, refreshCommunity, type CommunityMap } from './community'

/**
 * Community prices for the screen: the cached copy straight away, then a
 * refresh in the background. Also sends any reports waiting on the phone.
 */
export function useCommunityPrices(): CommunityMap {
  const [map, setMap] = useState<CommunityMap>(() => cachedCommunity())

  useEffect(() => {
    if (!communityEnabled) return
    let alive = true
    void flushQueue()
    void refreshCommunity().then((fresh) => {
      if (alive && fresh) setMap(fresh)
    })
    const onOnline = () => void flushQueue()
    window.addEventListener('online', onOnline)
    return () => {
      alive = false
      window.removeEventListener('online', onOnline)
    }
  }, [])

  return map
}
