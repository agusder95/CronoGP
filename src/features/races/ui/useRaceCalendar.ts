import { useEffect, useState } from 'react'
import type { DataResult, GrandPrix } from '../../../shared/domain/f1'
import {
  availableRows, loadCalendar, mergeCalendarRetry, type CalendarLoad, type CalendarSource,
} from '../application/loadCalendar'
import { resolveRaceCalendar, type RaceCompletionEvidence } from '../domain/calendar'

type Resource = 'calendar' | 'completion'

interface Snapshot {
  calendar: DataResult<GrandPrix[]> | null
  completion: DataResult<RaceCompletionEvidence[]> | null
  pending: Resource | null
}

const initialSnapshot: Snapshot = { calendar: null, completion: null, pending: 'calendar' }

function retryDeadline(result: DataResult<unknown> | null): number {
  return result?.kind === 'error' || result?.kind === 'partial' ? result.retryAt ?? 0 : 0
}

export function useRaceCalendar(season: number, source: CalendarSource) {
  const [snapshot, setSnapshot] = useState(initialSnapshot)
  const [attempt, setAttempt] = useState<{ target: CalendarLoad }>({ target: 'season' })
  const [now, setNow] = useState(Date.now)
  const retryAt = Math.max(retryDeadline(snapshot.calendar), retryDeadline(snapshot.completion))

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void loadCalendar(source, season, attempt.target, signal, (update) => {
      setNow(Date.now())
      setSnapshot((previous) => {
        if (update.resource === 'calendar') {
          const calendar = mergeCalendarRetry(previous.calendar, update.result)
          return {
            calendar,
            completion: availableRows(calendar).length ? previous.completion : null,
            pending: update.loadingCompletion ? 'completion' : null,
          }
        }
        return { ...previous, completion: mergeCalendarRetry(previous.completion, update.result), pending: null }
      })
    })
    return () => controller.abort()
  }, [source, season, attempt])

  useEffect(() => {
    const updateTime = () => setNow(Date.now())
    window.addEventListener('focus', updateTime)
    document.addEventListener('visibilitychange', updateTime)
    return () => {
      window.removeEventListener('focus', updateTime)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])

  useEffect(() => {
    let timer: number | undefined
    function releaseQuotaNotice() {
      const remaining = retryAt - Date.now()
      if (remaining > 0) {
        timer = window.setTimeout(releaseQuotaNotice, Math.min(remaining, 2_147_483_647))
      } else {
        setNow(Date.now())
      }
    }
    if (retryAt > 0) releaseQuotaNotice()
    return () => window.clearTimeout(timer)
  }, [retryAt])

  function retry(resource: Resource) {
    if (snapshot.pending || retryAt > Date.now()) return
    const target = resource === 'calendar' && snapshot.completion === null ? 'season' : resource
    setSnapshot((previous) => ({ ...previous, pending: resource }))
    setAttempt({ target })
  }

  return {
    ...snapshot,
    now,
    races: resolveRaceCalendar(availableRows(snapshot.calendar), availableRows(snapshot.completion), now),
    quotaWaiting: retryAt > now,
    retry,
  }
}
