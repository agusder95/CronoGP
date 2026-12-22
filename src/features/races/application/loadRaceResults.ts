import { raceId, type DataResult, type SessionResults } from '../../../shared/domain/f1'

export type ResultsSession = SessionResults['kind']
export type RaceResultsSource = (
  season: number, round: number, session: ResultsSession, signal: AbortSignal,
) => Promise<DataResult<SessionResults>>
export type RaceResultsOutcome = Exclude<DataResult<SessionResults>, { kind: 'cancelled' }>

export async function loadRaceResults(
  source: RaceResultsSource, season: number, round: number, session: ResultsSession, signal: AbortSignal,
): Promise<RaceResultsOutcome | null> {
  if (signal.aborted) return null
  let result: DataResult<SessionResults>
  try {
    result = await source(season, round, session, signal)
  } catch {
    result = { kind: 'error', reason: 'service' }
  }
  if (signal.aborted) return null
  if (result.kind === 'cancelled') return { kind: 'error', reason: 'service' }
  if ((result.kind === 'available' || result.kind === 'partial')
    && (result.data.raceId !== raceId(season, round) || result.data.kind !== session)) {
    return { kind: 'error', reason: 'invalid-data' }
  }
  return result
}

export function retainRaceResults(previous: RaceResultsOutcome | undefined, next: RaceResultsOutcome): RaceResultsOutcome {
  if (next.kind === 'error' && (previous?.kind === 'available' || previous?.kind === 'partial')) {
    return { ...next, kind: 'partial', data: previous.data }
  }
  return next
}
