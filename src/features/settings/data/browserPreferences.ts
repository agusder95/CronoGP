import type { PreferencesServices } from '../application/preferences'

const darkQuery = '(prefers-color-scheme: dark)'

export function isBrowserTimeZone(zone: string): boolean {
  if (!/^[A-Za-z][A-Za-z0-9_+./-]*$/.test(zone)) return false
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

export const browserPreferences: PreferencesServices = {
  storage: {
    read: (key) => window.localStorage.getItem(key),
    write: (key, value) => window.localStorage.setItem(key, value),
  },
  device() {
    let timeZone: string | undefined
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    } catch {
      timeZone = undefined
    }
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language].filter(Boolean)
    return { languages, timeZone, dark: window.matchMedia(darkQuery).matches }
  },
  subscribe(listener) {
    const colorScheme = window.matchMedia(darkQuery)
    colorScheme.addEventListener('change', listener)
    window.addEventListener('languagechange', listener)
    window.addEventListener('focus', listener)
    return () => {
      colorScheme.removeEventListener('change', listener)
      window.removeEventListener('languagechange', listener)
      window.removeEventListener('focus', listener)
    }
  },
  timeZones() {
    try {
      return Intl.supportedValuesOf?.('timeZone') ?? null
    } catch {
      return null
    }
  },
  isTimeZone: isBrowserTimeZone,
}
