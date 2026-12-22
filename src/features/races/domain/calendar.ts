import type { GrandPrix, RaceId, RaceStatus } from '../../../shared/domain/f1'

const firstSeason = 2023

export interface RaceCompletionEvidence {
  raceId: RaceId
  circuitId: string
}

export function currentCalendarSeason(now: Date): number {
  return Math.max(firstSeason, now.getUTCFullYear())
}

export function calendarSeasons(lastSeason: number): number[] {
  return Array.from({ length: lastSeason - firstSeason + 1 }, (_, index) => lastSeason - index)
}

export function resolveCalendarSeason(values: string[], lastSeason: number) {
  if (values.length === 0) return { season: lastSeason, replaceInvalid: false }
  const [value] = values
  const season = Number(value)
  if (values.length === 1 && /^\d{4}$/.test(value) && season >= firstSeason && season <= lastSeason) {
    return { season, replaceInvalid: false }
  }
  return { season: lastSeason, replaceInvalid: true }
}

export function featuredGrandPrix(races: readonly GrandPrix[], now: number): GrandPrix | undefined {
  const current = races.find(({ status }) => status === 'inProgress')
  if (current) return current

  let next: GrandPrix | undefined
  let nextStart = Infinity
  for (const race of races) {
    if (race.status !== 'scheduled' && race.status !== 'unknown') continue
    const start = Date.parse(race.sessions.find(({ kind }) => kind === 'race')?.startsAt ?? '')
    if (start > now && (start < nextStart || (start === nextStart && next && race.round < next.round))) {
      next = race
      nextStart = start
    }
  }
  return next
}

function calendarStatus(race: GrandPrix, circuits: ReadonlySet<string> | undefined, now: number): RaceStatus {
  if (race.status === 'inProgress' || race.status === 'postponed' || race.status === 'cancelled') {
    return race.status
  }

  const start = race.sessions.find(({ kind }) => kind === 'race')?.startsAt
  const future = start != null && Date.parse(start) > now
  if (circuits) {
    return !future && circuits.size === 1 && circuits.has(race.circuit.id) ? 'finished' : 'unknown'
  }

  return future ? 'scheduled' : 'unknown'
}

export function resolveRaceCalendar(races: GrandPrix[], evidence: RaceCompletionEvidence[], now: number): GrandPrix[] {
  const circuitsByRace = new Map<RaceId, Set<string>>()
  for (const { raceId, circuitId } of evidence) {
    const circuits = circuitsByRace.get(raceId) ?? new Set<string>()
    circuits.add(circuitId)
    circuitsByRace.set(raceId, circuits)
  }

  const unique = new Map<RaceId, GrandPrix>()
  for (const race of races) {
    if (!unique.has(race.id)) {
      unique.set(race.id, { ...race, status: calendarStatus(race, circuitsByRace.get(race.id), now) })
    }
  }
  return [...unique.values()].sort((left, right) => left.date.localeCompare(right.date) || left.round - right.round)
}
