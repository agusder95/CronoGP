import { expect, test } from 'vitest'
import { raceId, type GrandPrix } from '../../../shared/domain/f1'
import { calendarSeasons, currentCalendarSeason, featuredGrandPrix, resolveCalendarSeason, resolveRaceCalendar } from './calendar'

const now = Date.parse('2026-03-05T14:00:00Z')

function gp(round: number, startsAt: string | null, date = '2026-03-05'): GrandPrix {
  return {
    id: raceId(2026, round), season: 2026, round, name: `GP ${round}`,
    circuit: { id: 'test_circuit', name: 'Circuito' }, date, status: 'unknown',
    sessions: [{ kind: 'race', date, startsAt }],
  }
}

test('uses the UTC year and never resolves an invalid or duplicated season into a request', () => {
  expect(currentCalendarSeason(new Date('2026-12-31T20:59:59-03:00'))).toBe(2026)
  expect(currentCalendarSeason(new Date('2026-12-31T21:00:00-03:00'))).toBe(2027)
  expect(calendarSeasons(2026)).toEqual([2026, 2025, 2024, 2023])
  expect(resolveCalendarSeason([], 2026)).toEqual({ season: 2026, replaceInvalid: false })
  expect(resolveCalendarSeason(['2023'], 2026)).toEqual({ season: 2023, replaceInvalid: false })
  for (const values of [['2022'], ['2027'], ['2023.0'], ['2023', '2024'], ['']]) {
    expect(resolveCalendarSeason(values, 2026)).toEqual({ season: 2026, replaceInvalid: true })
  }
})

test('orders by the published day and then round, keeping two races at the same circuit', () => {
  const second = gp(2, null)
  const races = [gp(1, null, '2026-03-06'), gp(3, null), second, second]
  expect(resolveRaceCalendar(races, [], now).map(({ id }) => id)).toEqual(['2026-2', '2026-3', '2026-1'])
  expect(races).toHaveLength(4)
})

test('plans only a future race instant; a present, past or date-only start stays unconfirmed', () => {
  const races = [
    gp(1, '2026-03-05T14:01:00Z'), gp(2, '2026-03-05T14:00:00Z'),
    gp(3, '2026-03-05T13:59:00Z'), gp(4, null, '2026-03-06'),
  ]
  expect(resolveRaceCalendar(races, [], now).map(({ status }) => status))
    .toEqual(['scheduled', 'unknown', 'unknown', 'unknown'])
})

test('requires matching season, round and circuit, and handles incompatible dates and evidence', () => {
  const races = [
    gp(1, null), gp(2, null), gp(3, null), gp(4, '2026-03-05T16:00:00Z'), gp(5, null), gp(6, null),
  ]
  const result = resolveRaceCalendar(races, [
    { raceId: '2026-1', circuitId: 'test_circuit' },
    { raceId: '2025-2', circuitId: 'test_circuit' },
    { raceId: '2026-3', circuitId: 'wrong_circuit' },
    { raceId: '2026-4', circuitId: 'test_circuit' },
    { raceId: '2026-5', circuitId: 'test_circuit' },
    { raceId: '2026-5', circuitId: 'wrong_circuit' },
    { raceId: '2026-7', circuitId: 'test_circuit' },
  ], now)
  expect(result.map(({ status }) => status)).toEqual(['finished', 'unknown', 'unknown', 'unknown', 'unknown', 'unknown'])
})

test('keeps explicitly supplied live, postponed and cancelled signals separate from inference', () => {
  const races: GrandPrix[] = [
    { ...gp(1, null), status: 'inProgress' },
    { ...gp(2, null), status: 'postponed' },
    { ...gp(3, null), status: 'cancelled' },
  ]
  expect(resolveRaceCalendar(races, [], now).map(({ status }) => status))
    .toEqual(['inProgress', 'postponed', 'cancelled'])
})

test('features a confirmed live race or the nearest scheduled start with round as tiebreaker', () => {
  const early = gp(1, '2026-03-05T15:00:00Z')
  const live: GrandPrix = { ...gp(3, null), status: 'inProgress' }
  const races: GrandPrix[] = [
    { ...gp(4, '2026-03-05T14:10:00Z'), status: 'postponed' },
    gp(2, '2026-03-05T15:00:00Z'), early, gp(5, null), gp(6, '2026-03-05T13:00:00Z'),
  ]
  expect(featuredGrandPrix(races, now)).toEqual(early)
  expect(featuredGrandPrix([...races, live], now)).toEqual(live)
  expect(featuredGrandPrix(races, Date.parse('2026-03-05T16:00:00Z'))).toBeUndefined()
})
