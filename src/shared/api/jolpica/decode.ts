export type RecordValue = Record<string, unknown>

export function record(value: unknown): RecordValue | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  return value as RecordValue
}

export function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function integer(value: unknown, minimum = 0): number | null {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  return typeof number === 'number' && Number.isSafeInteger(number) && number >= minimum ? number : null
}

export function points(value: unknown): number | null {
  const number = typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : value
  return typeof number === 'number' && Number.isFinite(number) && number >= 0 ? number : null
}

export function constructorEntity(value: unknown) {
  const raw = record(value)
  const id = text(raw?.constructorId)
  const name = text(raw?.name)
  return id && name ? { id, name } : null
}

export function driverEntity(value: unknown) {
  const raw = record(value)
  const id = text(raw?.driverId)
  const givenName = text(raw?.givenName)
  const familyName = text(raw?.familyName)
  return id && givenName && familyName ? { id, name: `${givenName} ${familyName}` } : null
}

export function validSeason(season: number) {
  return integer(season, 2023) !== null
}

export function validRound(round: number) {
  return integer(round, 1) !== null
}
