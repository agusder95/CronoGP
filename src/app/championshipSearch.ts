import { resolveCalendarSeason } from '../features/races'
import type { ChampionshipKind } from '../shared/domain/f1'

export function resolveChampionshipSearch(search: URLSearchParams, currentSeason: number) {
  const { season, replaceInvalid } = resolveCalendarSeason(search.getAll('season'), currentSeason)
  const kinds = search.getAll('kind')
  const requestedKind = kinds[0]
  const validKind = kinds.length === 1 && (requestedKind === 'drivers' || requestedKind === 'constructors')
  const kind: ChampionshipKind = validKind ? requestedKind : 'drivers'
  const invalidKind = kinds.length > 0 && !validKind
  const corrected = replaceInvalid || invalidKind ? new URLSearchParams(search) : null
  if (replaceInvalid) corrected?.delete('season')
  if (invalidKind) corrected?.delete('kind')
  return { season, kind, corrected }
}

export function championshipSearch(search: URLSearchParams, season: number, kind: ChampionshipKind) {
  const next = new URLSearchParams(search)
  next.set('season', String(season))
  next.set('kind', kind)
  return next
}
