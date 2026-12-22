import { expect, test } from 'vitest'
import type { ResultRow } from '../../../shared/domain/f1'
import { messages } from '../../../shared/i18n/catalog'
import { formatResultDuration, orderedResultRows, qualifyingCuts, resultStatus, sprintGridRows } from './resultPresentation'

function classifiedRow(position: number): ResultRow {
  return {
    driver: { id: String(position), name: String(position) }, position, positionText: String(position),
    constructor: null, status: null, laps: null, elapsedMs: null, gapMs: null,
    qualifyingMs: null, fastestLapMs: null, eventPoints: null,
  }
}

test.each([[2023, 20, 15], [2026, 22, 16]])('checks both phase groups in a complete %i classification', (season, size, q1) => {
  const rows = Array.from({ length: size }, (_, index): ResultRow => ({
    ...classifiedRow(index + 1),
    qualifyingMs: [90_000, index < q1 ? 89_000 : null, index < 10 ? 88_000 : null],
  }))
  expect(qualifyingCuts(rows, season)).toEqual({ q1, q2: 10 })
  rows[9].qualifyingMs = [90_000, 89_000, null]
  expect(qualifyingCuts(rows, season)).toEqual({ q1 })
  rows[q1 - 1].qualifyingMs = [90_000, null, null]
  expect(qualifyingCuts(rows, season)).toEqual({})
})

test('omits cutoffs for partial, unverified or reordered classifications', () => {
  const rows = Array.from({ length: 22 }, (_, index): ResultRow => ({
    ...classifiedRow(index + 1),
    qualifyingMs: [90_000, index < 16 ? 89_000 : null, index < 10 ? 88_000 : null],
  }))
  expect(qualifyingCuts(rows.slice(0, 20), 2026)).toEqual({})
  expect(qualifyingCuts(rows, 2027)).toEqual({})
  rows[9].status = 'Disqualified'
  expect(qualifyingCuts(rows, 2026)).toEqual({})
})

test('orders the Sprint grid independently of finishing order and preserves missing positions', () => {
  const sprint = [
    { ...classifiedRow(1), gridPosition: 4 },
    { ...classifiedRow(2), gridPosition: null },
    { ...classifiedRow(3), gridPosition: 1 },
  ]
  expect(sprintGridRows(sprint).map(({ position, gridPosition }) => [position, gridPosition]))
    .toEqual([[3, 1], [1, 4], [2, null]])
  expect(sprint[0].position).toBe(1)
})

test('formats published durations, including zero, millisecond padding and hour boundaries', () => {
  expect(formatResultDuration(5_562_436, ',')).toBe('1:32:42,436')
  expect(formatResultDuration(89_002, '.')).toBe('1:29.002')
  expect(formatResultDuration(2_137, '.', true)).toBe('+2.137')
  expect(formatResultDuration(0, ',')).toBe('0,000')
})

test('orders by published position without mutating rows or inventing tie breaks', () => {
  function row(id: string, position: number, positionText: string): ResultRow {
    return {
      driver: { id, name: id }, position, positionText, constructor: null, status: null, laps: null,
      elapsedMs: null, gapMs: null, qualifyingMs: null, fastestLapMs: null, eventPoints: null,
    }
  }
  const rows = [row('b', 2, '2'), row('a', 1, '1'), row('c', 2, 'D')]

  expect(orderedResultRows(rows).map(({ driver, positionText }) => [driver.id, positionText])).toEqual([
    ['a', '1'], ['b', '2'], ['c', 'D'],
  ])
  expect(rows[0].driver.id).toBe('b')
})

test('translates known classifications and preserves the provider’s other status text', () => {
  const t = (key: keyof typeof messages.es) => messages.es[key]

  expect(resultStatus('Lapped', t)).toBe('Doblado')
  expect(resultStatus('Retired', t)).toBe('Retirado')
  expect(resultStatus('Disqualified', t)).toBe('Descalificado')
  expect(resultStatus('Collision damage', t)).toBe('Collision damage')
  expect(resultStatus(null, t)).toBeNull()
})
