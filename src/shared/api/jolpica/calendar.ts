import { raceId, type DataResult, type GrandPrix, type RaceId, type ScheduledSession, type SessionKind } from '../../domain/f1'
import { integer, record, text, validRound, validSeason } from './decode'
import { collectRows, mapAvailable, type DecodedRow, type ReadOptions } from './pagination'

interface CalendarOptions extends ReadOptions {
  completedRaces?: ReadonlySet<RaceId>
  now?: () => number
}

const sessions = [
  ['FirstPractice', 'practice1'],
  ['SecondPractice', 'practice2'],
  ['ThirdPractice', 'practice3'],
  ['Qualifying', 'qualifying'],
  ['SprintShootout', 'sprintQualifying'],
  ['SprintQualifying', 'sprintQualifying'],
  ['Sprint', 'sprint'],
] as const

function calendarDate(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const time = Date.parse(`${value}T00:00:00Z`)
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return null
  return value
}

function session(kind: SessionKind, date: string, time: unknown): ScheduledSession {
  if (typeof time !== 'string' || !/^\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z?$/.test(time)) {
    return { kind, date, startsAt: null }
  }
  const input = time.endsWith('Z') ? time : `${time}Z`
  const timestamp = Date.parse(`${date}T${input}`)
  const startsAt = Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null
  return { kind, date, startsAt: startsAt?.startsWith(`${date}T`) ? startsAt : null }
}

function decodeRace(
  value: unknown, season: number, round: number | undefined, options: CalendarOptions,
): DecodedRow<GrandPrix> | null {
  const raw = record(value)
  if (!raw) return null
  const publishedRound = integer(raw.round, 1)
  const date = calendarDate(raw.date)
  const name = text(raw.raceName)
  const circuit = record(raw.Circuit)
  const circuitId = text(circuit?.circuitId)
  const circuitName = text(circuit?.circuitName)
  if (integer(raw.season) !== season || publishedRound === null || (round !== undefined && round !== publishedRound)
    || !date || !name || !circuitId || !circuitName) return null

  const id = raceId(season, publishedRound)
  const race = session('race', date, raw.time)
  let incomplete = raw.time != null && race.startsAt === null
  const schedule = new Map<SessionKind, ScheduledSession>()
  for (const [field, kind] of sessions) {
    if (raw[field] == null) continue
    const source = record(raw[field])
    const sessionDate = calendarDate(source?.date)
    if (!sessionDate) {
      incomplete = true
      continue
    }
    const planned = session(kind, sessionDate, source?.time)
    incomplete ||= source?.time != null && planned.startsAt === null
    const prior = schedule.get(kind)
    if (prior && (prior.date !== planned.date || prior.startsAt !== planned.startsAt)) {
      incomplete = true
    } else {
      schedule.set(kind, planned)
    }
  }
  schedule.set('race', race)

  let status: GrandPrix['status'] = 'unknown'
  if (options.completedRaces?.has(id)) {
    status = 'finished'
  } else if (race.startsAt && Date.parse(race.startsAt) > (options.now ?? Date.now)()) {
    status = 'scheduled'
  }
  return {
    id,
    incomplete,
    value: { id, season, round: publishedRound, date, name, circuit: { id: circuitId, name: circuitName },
      status, sessions: [...schedule.values()] },
  }
}

async function readRaces(season: number, round: number | undefined, options: CalendarOptions) {
  const path = round === undefined ? `${season}/races.json` : `${season}/${round}/races.json`
  return collectRows(path, (root) => {
    const rows = record(root.RaceTable)?.Races
    return Array.isArray(rows) && (round === undefined || rows.length <= 1) ? { rows } : null
  }, (row) => decodeRace(row, season, round, options), options)
}

export async function getCalendar(season: number, options: CalendarOptions = {}): Promise<DataResult<GrandPrix[]>> {
  if (!validSeason(season)) return { kind: 'error', reason: 'invalid-query' }
  return mapAvailable(await readRaces(season, undefined, options), (data) => data.rows)
}

export async function getGrandPrix(
  season: number, round: number, options: CalendarOptions = {},
): Promise<DataResult<GrandPrix>> {
  if (!validSeason(season) || !validRound(round)) return { kind: 'error', reason: 'invalid-query' }
  return mapAvailable(await readRaces(season, round, options), (data) => data.rows[0])
}
