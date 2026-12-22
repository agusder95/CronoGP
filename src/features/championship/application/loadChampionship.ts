import type { Championship, ChampionshipKind, DataResult } from '../../../shared/domain/f1'

export type ChampionshipSource = (
  season: number, kind: ChampionshipKind, signal: AbortSignal,
) => Promise<DataResult<Championship>>
export type ChampionshipOutcome = Exclude<DataResult<Championship>, { kind: 'cancelled' | 'unavailable' }>

export async function loadChampionship(
  source: ChampionshipSource, season: number, kind: ChampionshipKind, signal: AbortSignal,
): Promise<ChampionshipOutcome | null> {
  if (signal.aborted) return null
  let result: DataResult<Championship>
  try {
    result = await source(season, kind, signal)
  } catch {
    result = { kind: 'error', reason: 'service' }
  }
  if (signal.aborted) return null
  if (result.kind === 'cancelled' || result.kind === 'unavailable') return { kind: 'error', reason: 'service' }
  if ((result.kind === 'available' || result.kind === 'partial')
    && (result.data.season !== season || result.data.kind !== kind)) {
    return { kind: 'error', reason: 'invalid-data' }
  }
  return result
}

export function retainChampionship(previous: ChampionshipOutcome | undefined, result: ChampionshipOutcome) {
  if (result.kind === 'error' && (previous?.kind === 'available' || previous?.kind === 'partial')) {
    return { ...result, kind: 'partial', data: previous.data } satisfies ChampionshipOutcome
  }
  return result
}
