import { expect, test, vi } from 'vitest'
import type { DataResult, SessionResults } from '../../../shared/domain/f1'
import { loadRaceResults, retainRaceResults } from './loadRaceResults'

const published = { kind: 'available', data: { raceId: '2023-4', kind: 'sprint', rows: [] } } as const satisfies
  DataResult<SessionResults>

test('loads only the selected session and checks the result identity', async () => {
  const source = vi.fn(async () => published)
  const { signal } = new AbortController()

  await expect(loadRaceResults(source, 2023, 4, 'sprint', signal)).resolves.toEqual(published)
  expect(source).toHaveBeenCalledExactlyOnceWith(2023, 4, 'sprint', signal)
  await expect(loadRaceResults(source, 2023, 4, 'race', signal)).resolves.toEqual({
    kind: 'error', reason: 'invalid-data',
  })
  await expect(loadRaceResults(source, 2023, 1, 'sprint', signal)).resolves.toEqual({
    kind: 'error', reason: 'invalid-data',
  })
})

test('discards an aborted response even when the source resolves late', async () => {
  const controller = new AbortController()
  let deliver!: (result: DataResult<SessionResults>) => void
  const load = loadRaceResults(() => new Promise((resolve) => { deliver = resolve }),
    2023, 4, 'sprint', controller.signal)

  controller.abort()
  deliver(published)

  await expect(load).resolves.toBeNull()
})

test('retains usable previous data after a failed refresh, with the current deadline', () => {
  const failure = { kind: 'error', reason: 'rate-limit', retryAt: 1000 } as const

  expect(retainRaceResults(published, failure)).toEqual({ ...failure, kind: 'partial', data: published.data })
  expect(retainRaceResults(undefined, failure)).toEqual(failure)
  expect(retainRaceResults(published, { kind: 'empty' })).toEqual({ kind: 'empty' })
})
