import { expect, test, vi } from 'vitest'
import type { JsonRequest } from '../http'
import { getCalendar, getGrandPrix } from './calendar'

const race = {
  season: '2023', round: '2', raceName: 'GP de prueba', date: '2023-03-12', time: '07:00:00Z',
  Circuit: { circuitId: 'circuit-1', circuitName: 'Circuito de prueba' },
}

function calendar(rows: unknown[]) {
  return vi.fn<JsonRequest>().mockResolvedValue({
    kind: 'ok',
    payload: { MRData: { limit: '100', offset: '0', total: String(rows.length), RaceTable: { Races: rows } } },
  })
}

test('retains UTC across midnight and the DST transition, and keeps date-only sessions', async () => {
  const request = calendar([{
    ...race,
    FirstPractice: { date: '2023-03-12', time: '00:00:00Z' },
    Qualifying: { date: '2023-03-12', time: '06:59:00Z' },
    ThirdPractice: { date: '2023-03-11' },
    SprintShootout: { date: '2023-03-11', time: '08:00:00Z' },
  }])
  const result = await getGrandPrix(2023, 2, { request, now: () => Date.parse('2023-03-01T00:00:00Z') })
  expect(request).toHaveBeenCalledWith('2023/2/races.json?limit=100&offset=0', undefined)
  expect(result).toMatchObject({
    kind: 'available',
    data: { id: '2023-2', status: 'scheduled', sessions: [
      { kind: 'practice1', startsAt: '2023-03-12T00:00:00.000Z' },
      { kind: 'practice3', date: '2023-03-11', startsAt: null },
      { kind: 'qualifying', startsAt: '2023-03-12T06:59:00.000Z' },
      { kind: 'sprintQualifying', startsAt: '2023-03-11T08:00:00.000Z' },
      { kind: 'race', startsAt: '2023-03-12T07:00:00.000Z' },
    ] },
  })
})

test('recognizes the newer sprint qualifying field and only closes a past GP with published evidence', async () => {
  const request = calendar([{
    ...race, season: '2026', date: '2026-03-13', SprintQualifying: { date: '2026-03-12' },
  }])
  const now = () => Date.parse('2027-01-01T00:00:00Z')
  await expect(getCalendar(2026, { request, now, completedRaces: new Set(['2023-2']) })).resolves.toMatchObject({
    kind: 'available', data: [{ status: 'unknown', sessions: [{ kind: 'sprintQualifying' }, { kind: 'race' }] }],
  })
  await expect(getCalendar(2026, { request, now, completedRaces: new Set(['2026-2']) })).resolves.toMatchObject({
    kind: 'available', data: [{ id: '2026-2', status: 'finished' }],
  })
})

test('retains valid dates while rejecting impossible dates, hours and mismatched identities', async () => {
  const request = calendar([
    { ...race, time: '24:00:00Z', SecondPractice: { date: '2023-02-30' } },
    { ...race, season: '2024' },
  ])
  await expect(getCalendar(2023, { request })).resolves.toMatchObject({
    kind: 'partial', reason: 'invalid-data',
    data: [{ status: 'unknown', sessions: [{ kind: 'race', date: '2023-03-12', startsAt: null }] }],
  })
  await expect(getGrandPrix(2023, 1, { request: calendar([race]) })).resolves
    .toEqual({ kind: 'error', reason: 'invalid-data' })
})

test('distinguishes an empty calendar from an unsupported season, before sending any request', async () => {
  const request = calendar([])
  await expect(getCalendar(2022, { request })).resolves.toEqual({ kind: 'error', reason: 'invalid-query' })
  expect(request).not.toHaveBeenCalled()
  await expect(getCalendar(2023, { request })).resolves.toEqual({ kind: 'empty' })
})
