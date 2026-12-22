import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ChampionshipKind } from '../../../shared/domain/f1'
import { loadChampionship, retainChampionship, type ChampionshipOutcome, type ChampionshipSource } from '../application/loadChampionship'

export function useChampionship(season: number, kind: ChampionshipKind, source: ChampionshipSource) {
  const key = `${season}/${kind}`
  const [entries, setEntries] = useState<Record<string, ChampionshipOutcome>>({})
  const [pendingKey, setPendingKey] = useState<string | null>(key)
  const [retryAt, setRetryAt] = useState(0)
  const [refreshRequest, setRefreshRequest] = useState<{ key: string }>()
  const handledRefresh = useRef<typeof refreshRequest>(undefined)
  const shouldFetch = useEffectEvent((selection: string, refresh: boolean) => (
    retryAt <= Date.now() && (refresh || entries[selection]?.kind !== 'available')
  ))

  useEffect(() => {
    const refresh = refreshRequest?.key === key && handledRefresh.current !== refreshRequest
    if (refresh) handledRefresh.current = refreshRequest
    if (!shouldFetch(key, refresh)) {
      setPendingKey(null)
      return
    }

    const controller = new AbortController()
    setPendingKey(key)
    void loadChampionship(source, season, kind, controller.signal).then((result) => {
      if (!result || controller.signal.aborted) return
      if ((result.kind === 'error' || result.kind === 'partial') && result.retryAt) setRetryAt(result.retryAt)
      setEntries((previous) => ({ ...previous, [key]: retainChampionship(previous[key], result) }))
      setPendingKey(null)
    })
    return () => controller.abort()
  }, [key, season, kind, source, refreshRequest])

  useEffect(() => {
    if (!retryAt) return
    let timer: number | undefined
    function release() {
      window.clearTimeout(timer)
      const remaining = retryAt - Date.now()
      if (remaining > 0) timer = window.setTimeout(release, Math.min(remaining, 2_147_483_647))
      else setRetryAt((current) => current === retryAt ? 0 : current)
    }
    timer = window.setTimeout(release, Math.max(0, Math.min(retryAt - Date.now(), 2_147_483_647)))
    window.addEventListener('focus', release)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', release)
    }
  }, [retryAt])

  const pending = pendingKey === key
  return {
    result: entries[key],
    pending,
    quotaWaiting: retryAt > 0,
    refresh: () => {
      if (!pending && retryAt <= Date.now()) setRefreshRequest({ key })
    },
  }
}
