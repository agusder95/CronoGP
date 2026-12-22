import type { DataResult, GrandPrix } from '../../../shared/domain/f1'
import type { RaceCompletionEvidence } from '../domain/calendar'

export interface CalendarSource {
  readCalendar: (season: number, signal: AbortSignal) => Promise<DataResult<GrandPrix[]>>
  readCompletion: (season: number, signal: AbortSignal) => Promise<DataResult<RaceCompletionEvidence[]>>
}

export type CalendarLoad = 'season' | 'calendar' | 'completion'

export type CalendarUpdate =
  | { resource: 'calendar'; result: DataResult<GrandPrix[]>; loadingCompletion: boolean }
  | { resource: 'completion'; result: DataResult<RaceCompletionEvidence[]> }

export function availableRows<T>(result: DataResult<T[]> | null): T[] {
  return result?.kind === 'available' || result?.kind === 'partial' ? result.data : []
}

export function mergeCalendarRetry<T>(previous: DataResult<T[]> | null, next: DataResult<T[]>): DataResult<T[]> {
  const known = availableRows(previous)
  return next.kind === 'error' && known.length ? { ...next, kind: 'partial', data: known } : next
}

async function read<T>(operation: () => Promise<DataResult<T>>): Promise<DataResult<T>> {
  try {
    return await operation()
  } catch {
    return { kind: 'error', reason: 'service' }
  }
}

export async function loadCalendar(
  source: CalendarSource,
  season: number,
  target: CalendarLoad,
  signal: AbortSignal,
  publish: (update: CalendarUpdate) => void,
) {
  if (signal.aborted) return
  if (target !== 'completion') {
    const result = await read(() => source.readCalendar(season, signal))
    if (signal.aborted || result.kind === 'cancelled') return

    const loadingCompletion = target === 'season' && availableRows(result).length > 0
    publish({ resource: 'calendar', result, loadingCompletion })
    if (!loadingCompletion || signal.aborted) return
  }

  const result = await read(() => source.readCompletion(season, signal))
  if (!signal.aborted && result.kind !== 'cancelled') publish({ resource: 'completion', result })
}
