import { expect, test, vi } from 'vitest'
import type { JsonRequest } from '../http'
import { getRaceCompletion } from './raceCompletion'

function race(round: string, overrides: Record<string, unknown> = {}) {
  return { season: '2023', round, Circuit: { circuitId: 'test_circuit' }, Results: [{ position: '1' }], ...overrides }
}

function page(races: unknown[], total = races.length, offset = 0) {
  return {
    kind: 'ok' as const,
    payload: { MRData: { total, offset, limit: '2', RaceTable: { Races: races } } },
  }
}

test('reads winning race results by season, with offset measured in individual rows', async () => {
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(page([race('1'), race('2')], 3))
    .mockResolvedValueOnce(page([race('3')], 3, 2))
  await expect(getRaceCompletion(2023, { request })).resolves.toEqual({
    kind: 'available', data: [
      { raceId: '2023-1', circuitId: 'test_circuit' },
      { raceId: '2023-2', circuitId: 'test_circuit' },
      { raceId: '2023-3', circuitId: 'test_circuit' },
    ],
  })
  expect(request.mock.calls.map(([path]) => path)).toEqual([
    '2023/results/1.json?limit=100&offset=0',
    '2023/results/1.json?limit=100&offset=2',
  ])
})

test('preserves valid evidence beside an invalid position, circuit or season', async () => {
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(page([race('1'), race('2', { Results: [{ position: '2' }] })], 4))
    .mockResolvedValueOnce(page([race('3', { Circuit: {} }), race('4', { season: '2024' })], 4, 2))
  await expect(getRaceCompletion(2023, { request })).resolves.toEqual({
    kind: 'partial', reason: 'invalid-data', data: [{ raceId: '2023-1', circuitId: 'test_circuit' }],
  })
})

test('counts two result rows in one GP block and retains conflicting circuit evidence for the domain to reject', async () => {
  const request = vi.fn<JsonRequest>()
    .mockResolvedValueOnce(page([race('1', { Results: [{ position: 1 }, { position: 2 }] })], 3))
    .mockResolvedValueOnce(page([race('1', { Circuit: { circuitId: 'another_circuit' } })], 3, 2))
  await expect(getRaceCompletion(2023, { request })).resolves.toEqual({
    kind: 'partial', reason: 'invalid-data', data: [
      { raceId: '2023-1', circuitId: 'test_circuit' },
      { raceId: '2023-1', circuitId: 'another_circuit' },
    ],
  })
  expect(request.mock.calls[1][0]).toContain('offset=2')
})

test('returns empty for a season with no published results and rejects an unsupported season locally', async () => {
  const request = vi.fn<JsonRequest>().mockResolvedValue(page([]))
  await expect(getRaceCompletion(2022, { request })).resolves.toEqual({ kind: 'error', reason: 'invalid-query' })
  expect(request).not.toHaveBeenCalled()
  await expect(getRaceCompletion(2023, { request })).resolves.toEqual({ kind: 'empty' })
})
