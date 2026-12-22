import { raceId } from '../../domain/f1'
import { integer, record, text, validSeason, type RecordValue } from './decode'
import { collectRows, mapAvailable, type ReadOptions } from './pagination'

function sliceResults(root: RecordValue) {
  const races = record(root.RaceTable)?.Races
  if (!Array.isArray(races)) return null
  const rows: unknown[] = []
  for (const raw of races) {
    const race = record(raw)
    if (!race || !Array.isArray(race.Results)) return null
    for (const result of race.Results) rows.push({ race, result })
  }
  return { rows }
}

export async function getRaceCompletion(season: number, options: ReadOptions = {}) {
  if (!validSeason(season)) return { kind: 'error', reason: 'invalid-query' } as const

  const result = await collectRows(`${season}/results/1.json`, sliceResults, (row) => {
    const entry = record(row)
    const race = record(entry?.race)
    const result = record(entry?.result)
    const round = integer(race?.round, 1)
    const circuitId = text(record(race?.Circuit)?.circuitId)
    if (integer(race?.season) !== season || round === null || !circuitId || integer(result?.position) !== 1) {
      return null
    }

    const id = raceId(season, round)
    return { id: `${id}:${circuitId}`, value: { raceId: id, circuitId } }
  }, options)
  return mapAvailable(result, ({ rows }) => rows)
}
