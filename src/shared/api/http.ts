import type { DataFailure } from '../domain/f1'

export type JsonResponse = { kind: 'ok'; payload: unknown } | DataFailure | { kind: 'cancelled' }
export type JsonRequest = (path: string, signal?: AbortSignal) => Promise<JsonResponse>

interface TransportOptions {
  baseUrl: string
  requestsPerSecond: number
  requestsPerHour: number
  timeoutMs?: number
  fetcher?: typeof fetch
  now?: () => number
}

interface PendingRequest {
  controller: AbortController
  promise: Promise<JsonResponse>
  consumers: number
}

const second = 1_000
const hour = 3_600 * second

function retryDeadline(header: string | null, time: number): number {
  const value = header?.trim() ?? ''
  if (/^\d+$/.test(value)) {
    const deadline = time + Number(value) * second
    if (Number.isFinite(deadline)) return deadline
  } else if (value) {
    const date = Date.parse(value)
    if (Number.isFinite(date)) return Math.max(time, date)
  }
  return time + 60 * second
}

export function createJsonTransport({
  baseUrl,
  requestsPerSecond,
  requestsPerHour,
  timeoutMs = 10_000,
  fetcher = globalThis.fetch,
  now = Date.now,
}: TransportOptions): JsonRequest {
  const base = new URL(baseUrl)
  const active = new Map<string, PendingRequest>()
  let history: number[] = []
  let pauseUntil = 0

  async function send(url: URL, signal: AbortSignal): Promise<JsonResponse> {
    if (signal.aborted) return { kind: 'cancelled' }

    const time = now()
    history = history.filter((sent) => sent > time - hour)
    const recent = history.filter((sent) => sent > time - second)
    const hourDeadline = history.length >= requestsPerHour ? history[0] + hour : 0
    const secondDeadline = recent.length >= requestsPerSecond ? recent[0] + second : 0
    const retryAt = Math.max(pauseUntil, hourDeadline, secondDeadline)
    if (retryAt > time) return { kind: 'error', reason: 'rate-limit', retryAt }
    history.push(time)

    const timeout = AbortSignal.timeout(timeoutMs)
    let readingJson = false
    try {
      const response = await fetcher(url, {
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.any([signal, timeout]),
      })
      if (response.status === 429) {
        pauseUntil = Math.max(pauseUntil, retryDeadline(response.headers.get('Retry-After'), now()))
        return { kind: 'error', reason: 'rate-limit', retryAt: pauseUntil }
      }
      if (response.status === 401 || response.status === 403) {
        return { kind: 'error', reason: 'access' }
      }
      if (!response.ok) return { kind: 'error', reason: 'service' }

      readingJson = true
      const payload: unknown = await response.json()
      if (signal.aborted) return { kind: 'cancelled' }
      if (timeout.aborted) return { kind: 'error', reason: 'timeout' }
      return { kind: 'ok', payload }
    } catch (error) {
      if (signal.aborted) return { kind: 'cancelled' }
      if (timeout.aborted) return { kind: 'error', reason: 'timeout' }
      return { kind: 'error', reason: readingJson && error instanceof SyntaxError ? 'invalid-data' : 'network' }
    }
  }

  return async (path, signal) => {
    if (signal?.aborted) return { kind: 'cancelled' }
    let url: URL
    try {
      url = new URL(path, base)
    } catch {
      return { kind: 'error', reason: 'invalid-query' }
    }
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || url.username || url.password) {
      return { kind: 'error', reason: 'invalid-query' }
    }
    url.hash = ''
    url.searchParams.sort()
    const key = url.href

    let entry = active.get(key)
    if (!entry) {
      const controller = new AbortController()
      const request: PendingRequest = {
        controller,
        promise: Promise.resolve().then(() => send(url, controller.signal)),
        consumers: 0,
      }
      active.set(key, request)
      entry = request
    }
    const request = entry
    request.consumers += 1
    return new Promise<JsonResponse>((resolve) => {
      function finish(result: JsonResponse) {
        signal?.removeEventListener('abort', cancel)
        request.consumers -= 1
        if (request.consumers === 0 && active.get(key) === request) {
          active.delete(key)
          if (result.kind === 'cancelled') request.controller.abort()
        }
        resolve(result)
      }

      function cancel() {
        finish({ kind: 'cancelled' })
      }

      signal?.addEventListener('abort', cancel, { once: true })
      void request.promise.then((result) => {
        if (!signal?.aborted) finish(result)
      })
    })
  }
}
