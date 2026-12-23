import { expect, test, vi } from 'vitest'
import type { JsonRequest } from '../http'
import { getSessionResults } from './results'
import { getChampionship } from './standings'

const driver = (id: string) => ({ driverId: id, givenName: 'Piloto', familyName: id })
const team = (id: string) => ({ constructorId: id, name: id })

function racePage(field: string, rows: unknown[], total = rows.length, offset = 0) {
  return {
    kind: 'ok' as const,
    payload: {
      MRData: {
        limit: '2', offset, total,
        RaceTable: { Races: [{ season: '2023', round: '4', [field]: rows }] },
      },
    },
  }
}

function standingsPage(field: string, rows: unknown[], total = rows.length, offset = 0, round: unknown = '5') {
  return {
    kind: 'ok' as const,
    payload: {
      MRData: { limit: '2', offset, total,
        StandingsTable: { StandingsLists: [{ season: '2023', round, [field]: rows }] },
      },
    },
  }
}

test('decodes total time and relative gaps independently for sprint results', async () => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(racePage('SprintResults', [
    { Driver: driver('a'), Constructor: team('one'), position: '1', points: '8', status: 'Finished', grid: '4',
      Time: { millis: '2010000', time: '33:30.000' }, FastestLap: { Time: { time: '1:23.111' } } },
    { Driver: driver('b'), position: '2', points: '0', laps: '15', grid: '0',
      Time: { millis: '2010500', time: '+0.500' } },
  ]))
  await expect(getSessionResults(2023, 4, 'sprint', { request })).resolves.toMatchObject({
    kind: 'available', data: { raceId: '2023-4', kind: 'sprint', rows: [
      { eventPoints: 8, elapsedMs: 2_010_000, fastestLapMs: 83_111, gapMs: null, gridPosition: 4 },
      { eventPoints: 0, elapsedMs: 2_010_500, gapMs: 500, fastestLapMs: null, laps: 15, gridPosition: null },
    ] },
  })
  expect(request).toHaveBeenCalledWith('2023/4/sprint.json?limit=100&offset=0', undefined)
})

test('keeps qualifying splits, and differentiates unavailable and unpublished sessions', async () => {
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(racePage('QualifyingResults', [
      { position: '1', Driver: driver('a'), Q1: '1:30.123', Q2: '1:29.002', Q3: '' },
    ]))
    .mockResolvedValueOnce(racePage('Results', []))
  await expect(getSessionResults(2023, 4, 'qualifying', { request })).resolves.toMatchObject({
    kind: 'available', data: { rows: [{ qualifyingMs: [90_123, 89_002, null], eventPoints: null }] },
  })
  await expect(getSessionResults(2023, 4, 'race', { request })).resolves.toEqual({ kind: 'empty' })
  for (const kind of ['practice1', 'sprintQualifying'] as const) {
    await expect(getSessionResults(2023, 4, kind, { request })).resolves.toEqual({
      kind: 'unavailable', reason: 'unsupported-session',
    })
  }
  expect(request).toHaveBeenCalledTimes(2)
})

test('keeps valid result rows while rejecting malformed rows and duplicate drivers across pages', async () => {
  const first = { position: '1', Driver: driver('a'), points: '0' }
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(racePage('Results', [first, { position: '2' }], 4))
    .mockResolvedValueOnce(racePage('Results', [first, { position: '4', Driver: driver('b') }], 4, 2))
  const result = await getSessionResults(2023, 4, 'race', { request })
  expect(result).toMatchObject({ kind: 'partial', reason: 'invalid-data', data: { rows: [
    { position: 1, eventPoints: 0, elapsedMs: null },
    { position: 4, eventPoints: null },
  ] } })
  expect(request.mock.calls.map(([path]) => path)).toEqual([
    '2023/4/results.json?limit=100&offset=0',
    '2023/4/results.json?limit=100&offset=2',
  ])
})

test('stops on a repeated page offset and returns the accumulated rows', async () => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(racePage('Results', [
    { position: '1', Driver: driver('a') },
  ], 3))
  await expect(getSessionResults(2023, 4, 'race', { request })).resolves.toMatchObject({
    kind: 'partial', reason: 'invalid-data', data: { rows: [{ position: 1 }] },
  })
  expect(request).toHaveBeenCalledTimes(2)
})

test.each([
  { kind: 'ok' as const, payload: { unexpected: true } },
  racePage('Results', [{ position: 'bad', Driver: driver('a') }]),
  racePage('Results', [], 1),
])('rejects corrupt responses that contain no usable rows', async (response) => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(response)
  await expect(getSessionResults(2023, 4, 'race', { request })).resolves.toEqual({
    kind: 'error', reason: 'invalid-data',
  })
  expect(request).toHaveBeenCalledTimes(1)
})

test('preserves published standing order and ties when paging internal rows', async () => {
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(standingsPage('DriverStandings', [
      { position: '1', points: '6.5', Driver: driver('b') },
      { position: '1', points: '6.5', Driver: driver('a') },
    ], 3))
    .mockResolvedValueOnce(standingsPage('DriverStandings', [
      { position: '3', points: '0', Driver: driver('c') },
    ], 3, 2))
  await expect(getChampionship(2023, 'drivers', { request })).resolves.toMatchObject({
    kind: 'available', data: { kind: 'drivers', season: 2023, throughRound: 5, rows: [
      { competitor: { id: 'b' }, position: 1, championshipPoints: 6.5 },
      { competitor: { id: 'a' }, position: 1, championshipPoints: 6.5 },
      { competitor: { id: 'c' }, position: 3, championshipPoints: 0 },
    ] },
  })
  expect(request.mock.calls[1][0]).toBe('2023/driverstandings.json?limit=100&offset=2')
})

test('keeps a missing constructor standings cutoff and rejects a cutoff change mid-pagination', async () => {
  const first = { position: '1', points: '10', Constructor: team('a') }
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(standingsPage('ConstructorStandings', [first], 1, 0, null))
    .mockResolvedValueOnce(standingsPage('ConstructorStandings', [first], 2))
    .mockResolvedValueOnce(standingsPage('ConstructorStandings', [
      { position: '2', points: '8', Constructor: team('b') },
    ], 2, 1, '6'))
  await expect(getChampionship(2023, 'constructors', { request })).resolves.toMatchObject({
    kind: 'available', data: { throughRound: null, rows: [{ championshipPoints: 10 }] },
  })
  await expect(getChampionship(2023, 'constructors', { request })).resolves.toMatchObject({
    kind: 'partial', reason: 'invalid-data', data: { throughRound: 5, rows: [{ championshipPoints: 10 }] },
  })
  expect(request.mock.calls[0][0]).toBe('2023/constructorstandings.json?limit=100&offset=0')
})

test('keeps published driver teams in order without duplicate or malformed entries', async () => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(standingsPage('DriverStandings', [
    { position: '1', points: '10', Driver: driver('a'), Constructors: [
      team('rb'), { name: 'missing ID' }, team('red_bull'), { ...team('rb'), name: 'Duplicate' },
    ] },
    { position: '2', points: '6', Driver: driver('b'), Constructors: null },
  ]))
  await expect(getChampionship(2023, 'drivers', { request })).resolves.toMatchObject({
    kind: 'available', data: { rows: [
      { position: 1, championshipPoints: 10, constructors: [{ id: 'rb', name: 'rb' }, { id: 'red_bull' }] },
      { position: 2, championshipPoints: 6, constructors: [] },
    ] },
  })
  expect(request).toHaveBeenCalledTimes(1)
})

test('keeps a published constructor name when a result lacks the ID', async () => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(racePage('Results', [
    { position: '1', Driver: driver('a'), points: '25', Constructor: { name: 'Reported team' } },
  ]))
  await expect(getSessionResults(2023, 4, 'race', { request })).resolves.toMatchObject({
    kind: 'partial', reason: 'invalid-data', data: { rows: [
      { position: 1, eventPoints: 25, constructor: { id: null, name: 'Reported team' } },
    ] },
  })
})

test('preserves the quota deadline on a partial result and discards a cancelled result', async () => {
  const page = racePage('Results', [{ position: '1', Driver: driver('a') }], 2)
  const request = vi.fn<JsonRequest>().mockResolvedValueOnce(page)
    .mockResolvedValueOnce({ kind: 'error', reason: 'rate-limit', retryAt: 123 })
  await expect(getSessionResults(2023, 4, 'race', { request })).resolves.toMatchObject({
    kind: 'partial', reason: 'rate-limit', retryAt: 123, data: { rows: [{ position: 1 }] },
  })

  const controller = new AbortController()
  const abortedRequest = vi.fn<JsonRequest>().mockResolvedValueOnce(page).mockImplementationOnce(async () => {
    controller.abort()
    return { kind: 'cancelled' }
  })
  await expect(getSessionResults(2023, 4, 'race', { request: abortedRequest, signal: controller.signal }))
    .resolves.toEqual({ kind: 'cancelled' })
})
