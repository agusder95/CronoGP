import type { ResultRow } from '../../../shared/domain/f1'
import type { MessageKey } from '../../../shared/i18n/catalog'

export function orderedResultRows(rows: readonly ResultRow[]) {
  return [...rows].sort((a, b) => a.position - b.position)
}

export function sprintGridRows(rows: readonly ResultRow[]) {
  const grid = (row: ResultRow) => row.gridPosition ?? Infinity
  return [...rows].sort((a, b) => grid(a) - grid(b) || a.position - b.position)
}

export function qualifyingCuts(rows: readonly ResultRow[], season: number) {
  const fieldSize = season >= 2023 && season <= 2025 ? 20 : season === 2026 ? 22 : 0
  const hasTime = (row: ResultRow, phase: 0 | 1 | 2) => (row.qualifyingMs?.[phase] ?? 0) > 0
  const cuts: { q1?: number; q2?: number } = {}
  if (rows.length !== fieldSize || fieldSize === 0 || rows.some((row, index) =>
    row.position !== index + 1 || !hasTime(row, 0) || row.status !== null ||
    (row.positionText !== null && row.positionText !== String(row.position)))) return cuts

  // Full phase groups corroborate the sporting format, including the rows on either side.
  const phaseTwoSize = (fieldSize + 10) / 2
  if (rows.every((row, index) => (hasTime(row, 1) || hasTime(row, 2)) === (index < phaseTwoSize))) {
    cuts.q1 = phaseTwoSize
  }
  if (rows.every((row, index) => hasTime(row, 2) === (index < 10))) cuts.q2 = 10
  return cuts
}

export function formatResultDuration(ms: number, decimal: string, gap = false) {
  const hours = Math.floor(ms / 3_600_000)
  const minutes = Math.floor(ms / 60_000) % 60
  const seconds = Math.floor(ms / 1_000) % 60
  const fraction = String(ms % 1_000).padStart(3, '0')
  const padded = (part: number) => String(part).padStart(2, '0')
  const whole = hours ? `${hours}:${padded(minutes)}:${padded(seconds)}`
    : minutes ? `${minutes}:${padded(seconds)}` : String(seconds)
  return `${gap ? '+' : ''}${whole}${decimal}${fraction}`
}

const knownStatuses = new Map<string, MessageKey>([
  ['Finished', 'resultsFinished'],
  ['Lapped', 'resultsLapped'],
  ['Retired', 'resultsRetired'],
  ['Disqualified', 'resultsDisqualified'],
])

export function resultStatus(status: string | null, t: (key: MessageKey) => string) {
  if (status === null) return null
  const key = knownStatuses.get(status)
  return key ? t(key) : status
}
