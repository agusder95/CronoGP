import type { Championship, ChampionshipKind, DataResult, NamedEntity, StandingRow } from '../../domain/f1'
import { constructorEntity, driverEntity, integer, points, record, text, validSeason } from './decode'
import { collectRows, mapAvailable, type DecodedRow, type ReadOptions } from './pagination'

const operations = {
  drivers: { path: 'driverstandings', field: 'DriverStandings' },
  constructors: { path: 'constructorstandings', field: 'ConstructorStandings' },
} as const

function decodeConstructors(raw: unknown): NamedEntity[] {
  if (!Array.isArray(raw)) return []
  const teams = new Map<string, NamedEntity>()
  for (const item of raw) {
    const team = constructorEntity(item)
    if (team && !teams.has(team.id)) teams.set(team.id, team)
  }
  return [...teams.values()]
}

function decodeStanding(raw: unknown, kind: ChampionshipKind): DecodedRow<StandingRow> | null {
  const row = record(raw)
  if (!row) return null
  const competitor = kind === 'drivers' ? driverEntity(row.Driver) : constructorEntity(row.Constructor)
  const position = integer(row.position, 1)
  const championshipPoints = points(row.points)
  if (!competitor || position === null || championshipPoints === null) return null
  const positionText = text(row.positionText)
  return {
    id: competitor.id,
    incomplete: row.positionText != null && positionText === null,
    value: {
      competitor, position, positionText, championshipPoints,
      ...(kind === 'drivers' && { constructors: decodeConstructors(row.Constructors) }),
    },
  }
}

export async function getChampionship(
  season: number, kind: ChampionshipKind, options: ReadOptions = {},
): Promise<DataResult<Championship>> {
  if (!validSeason(season)) return { kind: 'error', reason: 'invalid-query' }
  const { path, field } = operations[kind]
  const result = await collectRows(`${season}/${path}.json`, (root) => {
    const lists = record(root.StandingsTable)?.StandingsLists
    if (!Array.isArray(lists) || lists.length > 1) return null
    if (lists.length === 0) return { rows: [] }
    const block = record(lists[0])
    if (!block || integer(block.season) !== season) return null
    const throughRound = integer(block.round, 0)
    if (block.round != null && throughRound === null) return null
    const rows = block[field]
    return Array.isArray(rows) ? { rows, throughRound } : null
  }, (row) => decodeStanding(row, kind), options)

  return mapAvailable(result, ({ rows, throughRound }) => ({ kind, season, throughRound, rows }))
}
