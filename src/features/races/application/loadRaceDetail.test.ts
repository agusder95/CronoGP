import { expect, test, vi } from 'vitest'
import type { DataResult, GrandPrix } from '../../../shared/domain/f1'
import { loadRaceDetail, mergeRaceDetailRetry, type RaceDetailResult } from './loadRaceDetail'

test('loads only the selected GP and publishes an empty response', async () => {
  const result = { kind: 'empty' } as const
  const source = vi.fn(async () => result)
  const publish = vi.fn()
  const { signal } = new AbortController()

  await loadRaceDetail(source, 2023, 4, signal, publish)

  expect(source).toHaveBeenCalledExactlyOnceWith(2023, 4, signal)
  expect(publish).toHaveBeenCalledExactlyOnceWith(result)
})

test('drops a late response when navigation aborts its signal', async () => {
  const controller = new AbortController()
  const publish = vi.fn()
  let deliver!: (value: DataResult<GrandPrix>) => void
  const source = () => new Promise<DataResult<GrandPrix>>((resolve) => { deliver = resolve })
  const load = loadRaceDetail(source, 2023, 4, controller.signal, publish)

  controller.abort()
  deliver({ kind: 'empty' })
  await load

  expect(publish).not.toHaveBeenCalled()
})

test('keeps usable partial data and the latest retry deadline when retry fails', () => {
  const gp: GrandPrix = {
    id: '2023-4', season: 2023, round: 4, name: 'Azerbaijan Grand Prix', status: 'unknown',
    circuit: { id: 'baku', name: 'Baku City Circuit' }, date: '2023-04-30',
    sessions: [{ kind: 'race', date: '2023-04-30', startsAt: '2023-04-30T11:00:00.000Z' }],
  }
  const previous: RaceDetailResult = { kind: 'partial', data: gp, reason: 'invalid-data' }
  const failed: RaceDetailResult = { kind: 'error', reason: 'rate-limit', retryAt: 2100 }

  expect(mergeRaceDetailRetry(previous, failed)).toEqual({ ...failed, kind: 'partial', data: gp })
  expect(mergeRaceDetailRetry(previous, { kind: 'available', data: gp })).toEqual({ kind: 'available', data: gp })
})
