import { useCallback, useEffect, useRef, useState } from 'react'
import {
  loadRaceResults, retainRaceResults, type RaceResultsOutcome, type RaceResultsSource, type ResultsSession,
} from '../application/loadRaceResults'

interface SessionLoad {
  result?: RaceResultsOutcome
  pending: boolean
}

export function useRaceResults(season: number, round: number, source: RaceResultsSource) {
  const [sessions, setSessions] = useState<Partial<Record<ResultsSession, SessionLoad>>>({})
  const [retryAt, setRetryAt] = useState(0)
  const outcomes = useRef(new Map<ResultsSession, RaceResultsOutcome>())
  const active = useRef(new Map<ResultsSession, AbortController>())
  const deadline = useRef(0)

  useEffect(() => {
    const requests = active.current
    const cached = outcomes.current
    return () => {
      for (const controller of requests.values()) controller.abort()
      requests.clear()
      cached.clear()
      deadline.current = 0
    }
  }, [season, round, source])

  useEffect(() => {
    if (!retryAt) return
    let timer: number
    function check() {
      window.clearTimeout(timer)
      const remaining = retryAt - Date.now()
      if (remaining > 0) timer = window.setTimeout(check, Math.min(remaining, 2_147_483_647))
      else setRetryAt((current) => current === retryAt ? 0 : current)
    }
    check()
    window.addEventListener('focus', check)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', check)
    }
  }, [retryAt])

  const request = useCallback((session: ResultsSession, retry = false) => {
    if (active.current.has(session) || (outcomes.current.has(session) && !retry)) return

    if (deadline.current > Date.now()) {
      if (!outcomes.current.has(session)) {
        const result: RaceResultsOutcome = { kind: 'error', reason: 'rate-limit', retryAt: deadline.current }
        outcomes.current.set(session, result)
        setSessions((previous) => ({ ...previous, [session]: { result, pending: false } }))
      }
      return
    }

    const controller = new AbortController()
    active.current.set(session, controller)
    const cached = outcomes.current.get(session)
    setSessions((previous) => ({ ...previous, [session]: { result: cached, pending: true } }))

    // Schedule after React can dispose the first development-mode effect.
    void Promise.resolve().then(() => loadRaceResults(source, season, round, session, controller.signal)).then((result) => {
      if (!result || active.current.get(session) !== controller) return
      active.current.delete(session)
      if ((result.kind === 'error' || result.kind === 'partial') && result.retryAt) {
        deadline.current = Math.max(deadline.current, result.retryAt)
        setRetryAt(deadline.current)
      }
      const retained = retainRaceResults(outcomes.current.get(session), result)
      outcomes.current.set(session, retained)
      setSessions((previous) => ({ ...previous, [session]: { result: retained, pending: false } }))
    })
  }, [round, season, source])

  return { sessions, quotaWaiting: retryAt > 0, request }
}
