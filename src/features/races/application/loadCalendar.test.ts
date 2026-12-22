import { expect, test, vi } from 'vitest'
import type { DataResult, GrandPrix } from '../../../shared/domain/f1'
import { loadCalendar, mergeCalendarRetry, type CalendarSource, type CalendarUpdate } from './loadCalendar'

const gp: GrandPrix = {
  id: '2023-1', season: 2023, round: 1, name: 'GP de prueba', date: '2023-03-04',
  circuit: { id: 'test', name: 'Circuito de prueba' }, status: 'unknown', sessions: [],
}
const calendar: DataResult<GrandPrix[]> = { kind: 'available', data: [gp] }

function source() {
  return {
    readCalendar: vi.fn<CalendarSource['readCalendar']>().mockResolvedValue(calendar),
    readCompletion: vi.fn<CalendarSource['readCompletion']>().mockResolvedValue({ kind: 'empty' }),
  }
}

test('publishes available races first and asks for evidence at most once', async () => {
  const ports = source()
  const signal = new AbortController().signal
  const publish = vi.fn<(update: CalendarUpdate) => void>()
  const evidence = { kind: 'partial', reason: 'invalid-data', data: [{ raceId: '2023-1', circuitId: 'test' }] } as const
  ports.readCompletion.mockResolvedValue({ ...evidence, data: [...evidence.data] })
  await loadCalendar(ports, 2023, 'season', signal, publish)
  expect(ports.readCalendar).toHaveBeenCalledExactlyOnceWith(2023, signal)
  expect(ports.readCompletion).toHaveBeenCalledExactlyOnceWith(2023, signal)
  expect(publish.mock.calls.map(([update]) => update)).toEqual([
    { resource: 'calendar', result: calendar, loadingCompletion: true },
    { resource: 'completion', result: evidence },
  ])
})

test.each([
  { kind: 'empty' },
  { kind: 'error', reason: 'rate-limit', retryAt: 1234 },
] as const)('does not query evidence when the calendar is $kind', async (result) => {
  const ports = source()
  ports.readCalendar.mockResolvedValue(result)
  const publish = vi.fn()
  await loadCalendar(ports, 2023, 'season', new AbortController().signal, publish)
  expect(publish).toHaveBeenCalledExactlyOnceWith({ resource: 'calendar', result, loadingCompletion: false })
  expect(ports.readCompletion).not.toHaveBeenCalled()
})

test('a manual retry asks only the resource it is retrying and keeps confirmed rows on errors', async () => {
  const ports = source()
  const signal = new AbortController().signal
  const publish = vi.fn()
  await loadCalendar(ports, 2023, 'calendar', signal, publish)
  expect(ports.readCompletion).not.toHaveBeenCalled()
  ports.readCalendar.mockClear()
  await loadCalendar(ports, 2023, 'completion', signal, publish)
  expect(ports.readCalendar).not.toHaveBeenCalled()
  expect(ports.readCompletion).toHaveBeenCalledExactlyOnceWith(2023, signal)
  expect(mergeCalendarRetry(calendar, { kind: 'error', reason: 'rate-limit', retryAt: 1200 })).toEqual({
    kind: 'partial', data: [gp], reason: 'rate-limit', retryAt: 1200,
  })
})

test('does not publish a stale season even if its underlying request resolves after cancellation', async () => {
  const ports = source()
  const controller = new AbortController()
  const publish = vi.fn()
  let resolve!: (result: DataResult<GrandPrix[]>) => void
  ports.readCalendar.mockImplementationOnce(() => new Promise((done) => { resolve = done }))
  const request = loadCalendar(ports, 2023, 'season', controller.signal, publish)
  controller.abort()
  resolve(calendar)
  await request
  expect(publish).not.toHaveBeenCalled()
  expect(ports.readCompletion).not.toHaveBeenCalled()
})
