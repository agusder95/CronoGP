import { expect, test, vi } from 'vitest'
import type { Championship, DataResult } from '../../../shared/domain/f1'
import { loadChampionship, retainChampionship } from './loadChampionship'

const standings: Championship = {
  season: 2023, kind: 'constructors', throughRound: 22,
  rows: [{ competitor: { id: 'red_bull', name: 'Red Bull' }, position: 1, positionText: '1', championshipPoints: 860 }],
}
const available = { kind: 'available', data: standings } as const

test('only publishes data matching the selected championship and retains nullable cutoffs', async () => {
  const source = vi.fn(async () => available)
  const { signal } = new AbortController()

  await expect(loadChampionship(source, 2023, 'constructors', signal)).resolves.toEqual(available)
  expect(source).toHaveBeenCalledExactlyOnceWith(2023, 'constructors', signal)
  await expect(loadChampionship(source, 2026, 'constructors', signal)).resolves.toMatchObject({ reason: 'invalid-data' })
  await expect(loadChampionship(source, 2023, 'drivers', signal)).resolves.toMatchObject({ reason: 'invalid-data' })
  for (const throughRound of [null, 0]) {
    const result = { ...available, data: { ...standings, throughRound } }
    await expect(loadChampionship(async () => result, 2023, 'constructors', signal)).resolves.toEqual(result)
  }
})

test('drops a late response after changing selection', async () => {
  let deliver!: (result: DataResult<Championship>) => void
  const controller = new AbortController()
  const load = loadChampionship(() => new Promise((resolve) => { deliver = resolve }),
    2023, 'constructors', controller.signal)
  controller.abort()
  deliver(available)
  await expect(load).resolves.toBeNull()
})

test('a failure retains the prior rows and cutoff and carries the new retry deadline', () => {
  const failure = { kind: 'error', reason: 'rate-limit', retryAt: 1000 } as const
  expect(retainChampionship(available, failure)).toEqual({ ...failure, kind: 'partial', data: standings })
  expect(retainChampionship(undefined, failure)).toEqual(failure)
  expect(retainChampionship(available, { kind: 'empty' })).toEqual({ kind: 'empty' })
})
