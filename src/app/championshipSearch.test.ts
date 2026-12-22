import { expect, test } from 'vitest'
import { championshipSearch, resolveChampionshipSearch } from './championshipSearch'

test('restores championship filters and defaults to current drivers', () => {
  expect(resolveChampionshipSearch(new URLSearchParams(), 2026)).toEqual({
    season: 2026, kind: 'drivers', corrected: null,
  })
  expect(resolveChampionshipSearch(new URLSearchParams('season=2023&kind=constructors'), 2026)).toEqual({
    season: 2023, kind: 'constructors', corrected: null,
  })
})

test('corrects only invalid or duplicated championship filters', () => {
  const bad = resolveChampionshipSearch(new URLSearchParams('season=9999&kind=drivers&kind=constructors&via=menu'), 2026)
  expect(bad).toMatchObject({ season: 2026, kind: 'drivers' })
  expect(bad.corrected?.toString()).toBe('via=menu')
  const partial = resolveChampionshipSearch(new URLSearchParams('season=2024&season=2025&kind=constructors'), 2026)
  expect(partial.corrected?.toString()).toBe('kind=constructors')
  expect(championshipSearch(bad.corrected!, 2023, 'constructors').toString()).toBe(
    'via=menu&season=2023&kind=constructors',
  )
})
