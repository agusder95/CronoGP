import { raceId, type DataResult, type ResultRow, type SessionKind, type SessionResults } from '../../domain/f1'
import { constructorEntity, driverEntity, integer, points, record, text, validRound, validSeason } from './decode'
import { collectRows, mapAvailable, type DecodedRow, type ReadOptions } from './pagination'

const operations = {
  race: { path: 'results', field: 'Results' },
  qualifying: { path: 'qualifying', field: 'QualifyingResults' },
  sprint: { path: 'sprint', field: 'SprintResults' },
} as const

function duration(value: unknown): number | null {
  if (typeof value !== 'string' || !/^(?:\d+:){0,2}\d+(?:\.\d{1,3})?$/.test(value)) return null
  const fields = value.split(':').map(Number)
  if (fields.slice(1).some((field) => field >= 60)) return null
  const milliseconds = Math.round(fields.reduce((seconds, field) => seconds * 60 + field, 0) * 1_000)
  return Number.isSafeInteger(milliseconds) ? milliseconds : null
}

function decodeResult(raw: unknown, kind: SessionResults['kind']): DecodedRow<ResultRow> | null {
  const row = record(raw)
  if (!row) return null
  const driver = driverEntity(row.Driver)
  const position = integer(row.position, 1)
  if (!driver || position === null) return null

  const team = constructorEntity(row.Constructor)
  const teamName = team?.name ?? text(record(row.Constructor)?.name)
  const positionText = text(row.positionText)
  const status = text(row.status)
  const laps = integer(row.laps)
  const eventPoints = kind === 'qualifying' ? null : points(row.points)
  const sprintGrid = kind === 'sprint' ? integer(row.grid) : null
  const qualifyingMs: ResultRow['qualifyingMs'] = kind === 'qualifying'
    ? [duration(row.Q1), duration(row.Q2), duration(row.Q3)]
    : null
  const time = record(row.Time)
  const display = text(time?.time)
  const relative = display?.startsWith('+') === true
  const parsedTime = relative ? duration(display?.slice(1)) : duration(display)
  const publishedElapsed = integer(time?.millis)
  const elapsedMs = publishedElapsed ?? (relative ? null : parsedTime)
  const gapMs = relative ? parsedTime : null
  const fastestLapTime = record(record(row.FastestLap)?.Time)
  const fastestLapMs = duration(fastestLapTime?.time)

  const invalidFields = [
    [row.Constructor, team],
    [row.positionText, positionText],
    [row.status, status],
    [row.laps, laps],
    [kind === 'qualifying' ? null : row.points, eventPoints],
    [kind === 'sprint' ? row.grid : null, sprintGrid],
    [row.Time, time],
    [time?.time, parsedTime],
    [time?.millis, publishedElapsed],
    [fastestLapTime?.time, fastestLapMs],
  ]
  const invalidSplits = qualifyingMs?.some((time, index) => {
    const rawSplit = row[`Q${index + 1}`]
    return rawSplit != null && rawSplit !== '' && time === null
  })

  return {
    id: driver.id,
    incomplete: invalidFields.some(([input, value]) => input != null && value === null) || invalidSplits,
    value: {
      driver, constructor: teamName ? { id: team?.id ?? null, name: teamName } : null,
      position, positionText, status, laps,
      elapsedMs, gapMs, fastestLapMs, qualifyingMs, eventPoints,
      ...(kind === 'sprint' && { gridPosition: sprintGrid || null }),
    },
  }
}

export async function getSessionResults(
  season: number, round: number, kind: SessionKind, options: ReadOptions = {},
): Promise<DataResult<SessionResults>> {
  if (!validSeason(season) || !validRound(round)) return { kind: 'error', reason: 'invalid-query' }
  if (kind !== 'race' && kind !== 'qualifying' && kind !== 'sprint') {
    return { kind: 'unavailable', reason: 'unsupported-session' }
  }

  const { path, field } = operations[kind]
  const result = await collectRows(`${season}/${round}/${path}.json`, (root) => {
    const groups = record(root.RaceTable)?.Races
    if (!Array.isArray(groups) || groups.length > 1) return null
    if (groups.length === 0) return { rows: [] }
    const race = record(groups[0])
    if (!race || integer(race.season) !== season || integer(race.round) !== round) return null
    const rows = race[field]
    return Array.isArray(rows) ? { rows } : null
  }, (row) => decodeResult(row, kind), options)

  return mapAvailable(result, ({ rows }) => ({ raceId: raceId(season, round), kind, rows }))
}
