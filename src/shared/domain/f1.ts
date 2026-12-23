export type RaceId = `${number}-${number}`

export type SessionKind =
  | 'practice1'
  | 'practice2'
  | 'practice3'
  | 'qualifying'
  | 'sprintQualifying'
  | 'sprint'
  | 'race'

export type RaceStatus = 'scheduled' | 'inProgress' | 'finished' | 'postponed' | 'cancelled' | 'unknown'

export interface ScheduledSession {
  kind: SessionKind
  date: string
  startsAt: string | null
}

export interface NamedEntity {
  id: string
  name: string
}

export interface TeamIdentity {
  id: string | null
  name: string
}

export interface GrandPrix {
  id: RaceId
  season: number
  round: number
  name: string
  circuit: NamedEntity
  date: string
  status: RaceStatus
  sessions: ScheduledSession[]
}

export interface ResultRow {
  driver: NamedEntity
  constructor: TeamIdentity | null
  position: number
  positionText: string | null
  status: string | null
  laps: number | null
  elapsedMs: number | null
  gapMs: number | null
  fastestLapMs: number | null
  qualifyingMs: [number | null, number | null, number | null] | null
  gridPosition?: number | null
  eventPoints: number | null
}

export interface SessionResults {
  raceId: RaceId
  kind: 'race' | 'qualifying' | 'sprint'
  rows: ResultRow[]
}

export type ChampionshipKind = 'drivers' | 'constructors'

export interface StandingRow {
  competitor: NamedEntity
  constructors?: NamedEntity[]
  position: number
  positionText: string | null
  championshipPoints: number
}

export interface Championship {
  kind: ChampionshipKind
  season: number
  throughRound: number | null
  rows: StandingRow[]
}

export type DataError =
  | 'invalid-query'
  | 'invalid-data'
  | 'access'
  | 'rate-limit'
  | 'service'
  | 'network'
  | 'timeout'

export interface DataFailure {
  kind: 'error'
  reason: DataError
  retryAt?: number
}

export type DataResult<T> =
  | { kind: 'available'; data: T }
  | { kind: 'partial'; data: T; reason: DataError; retryAt?: number }
  | { kind: 'empty' }
  | { kind: 'unavailable'; reason: 'unsupported-session' }
  | { kind: 'cancelled' }
  | DataFailure

export function raceId(season: number, round: number): RaceId {
  return `${season}-${round}`
}
