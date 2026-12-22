import { matchPath } from 'react-router'
import { currentCalendarSeason, resolveCalendarSeason } from '../features/races'
import type { MessageKey } from '../shared/i18n/catalog'

export const navigationRoutes = [
  { to: '/races', label: 'races' },
  { to: '/championship', label: 'championship' },
  { to: '/settings', label: 'settings' },
] as const

export const raceDetailPath = '/races/:season/:round'

export function validRaceParams(season?: string, round?: string, current = currentCalendarSeason(new Date())) {
  return !!season && !resolveCalendarSeason([season], current).replaceInvalid
    && !!round && /^[1-9]\d*$/.test(round) && Number.isSafeInteger(Number(round))
}

export function routeInfo(pathname: string): { title: MessageKey; section?: string } {
  const top = navigationRoutes.find(({ to }) => matchPath(to, pathname))
  if (top) return { title: top.label, section: top.to }
  const detail = matchPath(raceDetailPath, pathname)
  if (detail && validRaceParams(detail.params.season, detail.params.round)) {
    return { title: 'raceDetail', section: '/races' }
  }
  if (pathname === '/') return { title: 'races', section: '/races' }
  return { title: 'notFound' }
}
