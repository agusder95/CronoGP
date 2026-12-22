import { expect, test, vi } from 'vitest'
import { createJsonTransport } from './http'

const baseUrl = 'https://example.invalid/f1/'

function transport(fetcher: typeof fetch, now = () => 10_000, timeoutMs = 1_000) {
  return createJsonTransport({ baseUrl, requestsPerSecond: 4, requestsPerHour: 500, fetcher, now, timeoutMs })
}

test('shares active queries with equivalent filters and isolates consumer cancellation', async () => {
  let complete!: (response: Response) => void
  const fetcher = vi.fn<typeof fetch>(() => new Promise((resolve) => { complete = resolve }))
  const request = transport(fetcher)
  const first = new AbortController()
  const firstResult = request('races.json?offset=0&limit=10', first.signal)
  const secondResult = request('races.json?limit=10&offset=0')
  first.abort()

  await expect(firstResult).resolves.toEqual({ kind: 'cancelled' })
  const [url, options] = fetcher.mock.calls[0]
  expect(String(url)).toBe(`${baseUrl}races.json?limit=10&offset=0`)
  expect(options).toMatchObject({ credentials: 'omit', redirect: 'error' })
  expect(options?.signal?.aborted).toBe(false)
  complete(Response.json({ rows: [] }))
  await expect(secondResult).resolves.toEqual({ kind: 'ok', payload: { rows: [] } })
  expect(fetcher).toHaveBeenCalledTimes(1)
})

test('aborts the shared fetch when the last consumer leaves and allows a fresh request', async () => {
  const fetcher = vi.fn<typeof fetch>()
    .mockImplementationOnce((_, init) => new Promise((_, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true })
    }))
    .mockResolvedValueOnce(Response.json({ fresh: true }))
  const request = transport(fetcher)
  const controller = new AbortController()
  const first = request('races.json', controller.signal)
  await Promise.resolve()
  controller.abort()
  await expect(first).resolves.toEqual({ kind: 'cancelled' })
  expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true)
  await expect(request('races.json')).resolves.toEqual({ kind: 'ok', payload: { fresh: true } })
  expect(fetcher).toHaveBeenCalledTimes(2)
})

test.each([
  ['3', 13_000],
  ['Thu, 01 Jan 1970 00:00:20 GMT', 20_000],
  [null, 70_000],
  ['invalid date', 70_000],
])('applies the provider pause for Retry-After %s', async (header, retryAt) => {
  let time = 10_000
  const fetcher = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: header ? { 'Retry-After': header } : {} }))
    .mockResolvedValueOnce(Response.json([]))
  const request = transport(fetcher, () => time)
  const expected = { kind: 'error', reason: 'rate-limit', retryAt }
  await expect(request('races.json')).resolves.toEqual(expected)
  await expect(request('sprint.json')).resolves.toEqual(expected)
  expect(fetcher).toHaveBeenCalledTimes(1)
  time = retryAt
  await expect(request('sprint.json')).resolves.toEqual({ kind: 'ok', payload: [] })
})

test('enforces both local rate windows without resending rejected requests', async () => {
  let time = 10_000
  const fetcher = vi.fn<typeof fetch>(() => Promise.resolve(Response.json([])))
  const request = createJsonTransport({
    baseUrl, requestsPerSecond: 1, requestsPerHour: 2, now: () => time, fetcher,
  })
  await expect(request('races.json')).resolves.toMatchObject({ kind: 'ok' })
  await expect(request('sprint.json')).resolves.toEqual({ kind: 'error', reason: 'rate-limit', retryAt: 11_000 })
  time = 11_000
  await expect(request('sprint.json')).resolves.toMatchObject({ kind: 'ok' })
  await expect(request('results.json')).resolves.toEqual({ kind: 'error', reason: 'rate-limit', retryAt: 3_610_000 })
  expect(fetcher).toHaveBeenCalledTimes(2)
})

test.each([
  [403, 'access'],
  [503, 'service'],
])('maps HTTP %i to %s', async (status, reason) => {
  const request = transport(vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status })))
  await expect(request('races.json')).resolves.toEqual({ kind: 'error', reason })
})

test('distinguishes network or CORS rejection from invalid JSON and cancellation', async () => {
  const fetcher = vi.fn<typeof fetch>()
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce(new Response('not json'))
  const request = transport(fetcher)
  await expect(request('races.json')).resolves.toEqual({ kind: 'error', reason: 'network' })
  await expect(request('races.json')).resolves.toEqual({ kind: 'error', reason: 'invalid-data' })
  await expect(request('races.json', AbortSignal.abort())).resolves.toEqual({ kind: 'cancelled' })
  await expect(request('https://different.invalid/')).resolves.toEqual({ kind: 'error', reason: 'invalid-query' })
  expect(fetcher).toHaveBeenCalledTimes(2)
})

test('reports timeout separately when the fetch is aborted by its deadline', async () => {
  const fetcher = vi.fn<typeof fetch>((_, init) => new Promise((_, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true })
  }))
  await expect(transport(fetcher, Date.now, 5)('races.json')).resolves.toEqual({ kind: 'error', reason: 'timeout' })
})
