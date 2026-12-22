import type { DataResult, GrandPrix } from '../../../shared/domain/f1'

export type RaceDetailSource = (season: number, round: number, signal: AbortSignal) => Promise<DataResult<GrandPrix>>
export type RaceDetailResult = Exclude<DataResult<GrandPrix>, { kind: 'cancelled' | 'unavailable' }>

export async function loadRaceDetail(
  source: RaceDetailSource,
  season: number,
  round: number,
  signal: AbortSignal,
  publish: (result: RaceDetailResult) => void,
) {
  if (signal.aborted) return
  let result: DataResult<GrandPrix>
  try {
    result = await source(season, round, signal)
  } catch {
    result = { kind: 'error', reason: 'service' }
  }
  if (signal.aborted) return
  if (result.kind === 'cancelled' || result.kind === 'unavailable') {
    publish({ kind: 'error', reason: 'service' })
    return
  }
  publish(result)
}

export function mergeRaceDetailRetry(previous: RaceDetailResult | null, next: RaceDetailResult): RaceDetailResult {
  if (next.kind === 'error' && (previous?.kind === 'partial' || previous?.kind === 'available')) {
    return { ...next, kind: 'partial', data: previous.data }
  }
  return next
}
