import type { DataFailure, DataResult } from '../../domain/f1'
import { createJsonTransport, type JsonRequest } from '../http'
import { integer, record, type RecordValue } from './decode'

export interface ReadOptions {
  signal?: AbortSignal
  request?: JsonRequest
}

export interface PageSlice {
  rows: unknown[]
  throughRound?: number | null
}

export interface DecodedRow<T> {
  id: string
  value: T
  incomplete?: boolean
}

interface CollectedRows<T> {
  rows: T[]
  throughRound: number | null
}

const requestJolpica = createJsonTransport({
  baseUrl: 'https://api.jolpi.ca/ergast/f1/',
  requestsPerSecond: 4,
  requestsPerHour: 500,
})

export async function collectRows<T>(
  path: string,
  slice: (root: RecordValue) => PageSlice | null,
  decode: (row: unknown) => DecodedRow<T> | null,
  { request = requestJolpica, signal }: ReadOptions,
): Promise<DataResult<CollectedRows<T>>> {
  const data: CollectedRows<T> = { rows: [], throughRound: null }
  const seen = new Set<string>()
  let offset = 0
  let total: number | null = null
  let incomplete = false

  function failed({ reason, retryAt }: DataFailure): DataResult<CollectedRows<T>> {
    const failure = retryAt === undefined ? { reason } : { reason, retryAt }
    return data.rows.length > 0 ? { kind: 'partial', data, ...failure } : { kind: 'error', ...failure }
  }

  do {
    if (signal?.aborted) return { kind: 'cancelled' }
    const response = await request(`${path}?limit=100&offset=${offset}`, signal)
    if (signal?.aborted || response.kind === 'cancelled') return { kind: 'cancelled' }
    if (response.kind === 'error') return failed(response)

    const root = record(record(response.payload)?.MRData)
    const pageSize = integer(root?.limit, 1)
    const pageOffset = integer(root?.offset)
    const pageTotal = integer(root?.total)
    const page = root && slice(root)
    if (!page || pageSize === null || pageTotal === null || pageOffset !== offset
      || (total !== null && total !== pageTotal)
      || page.rows.length > pageSize || offset + page.rows.length > pageTotal
      || (page.rows.length === 0 && offset < pageTotal)) {
      return failed({ kind: 'error', reason: 'invalid-data' })
    }

    const round = page.throughRound ?? null
    if (total === null) data.throughRound = round
    if (data.throughRound !== round) return failed({ kind: 'error', reason: 'invalid-data' })
    total = pageTotal

    for (const raw of page.rows) {
      const item = decode(raw)
      if (!item || seen.has(item.id)) {
        incomplete = true
        continue
      }
      seen.add(item.id)
      data.rows.push(item.value)
      incomplete ||= item.incomplete === true
    }
    offset += page.rows.length
  } while (offset < total)

  if (incomplete) return failed({ kind: 'error', reason: 'invalid-data' })
  if (data.rows.length === 0) return { kind: 'empty' }
  return { kind: 'available', data }
}

export function mapAvailable<T, U>(result: DataResult<T>, map: (data: T) => U): DataResult<U> {
  if (result.kind === 'available' || result.kind === 'partial') {
    return { ...result, data: map(result.data) }
  }
  return result
}
