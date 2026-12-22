import type { Locale } from '../../../shared/i18n/catalog'
import { isPalette, type PaletteId, type ResolvedAppearance } from '../../../shared/theme/palettes'

export type LocalePreference = 'auto' | Locale
export type AppearancePreference = 'system' | ResolvedAppearance

export interface Preferences {
  locale: LocalePreference
  timeZone: string
  palette: PaletteId
  appearance: AppearancePreference
}

export interface DevicePreferences {
  languages: readonly string[]
  timeZone?: string
  dark: boolean
}

export const defaultPreferences: Preferences = {
  locale: 'auto',
  timeZone: 'auto',
  palette: 'base',
  appearance: 'system',
}

function supportedLocale(value: string): Locale | undefined {
  const language = value.toLowerCase().split('-')[0]
  return language === 'es' || language === 'en' ? language : undefined
}

export function resolvePreferences(
  preferences: Preferences,
  device: DevicePreferences,
  isTimeZone: (zone: string) => boolean,
) {
  const locale = preferences.locale === 'auto'
    ? device.languages.map(supportedLocale).find((value) => value !== undefined) ?? 'es'
    : preferences.locale
  const candidate = preferences.timeZone === 'auto' ? device.timeZone : preferences.timeZone
  const timeZone = candidate && isTimeZone(candidate) ? candidate : 'UTC'
  const appearance = preferences.appearance === 'system' ? (device.dark ? 'dark' : 'light') : preferences.appearance

  return { locale, timeZone, appearance, palette: preferences.palette } as const
}

export function parsePreferences(
  stored: string | null,
  isTimeZone: (zone: string) => boolean,
): Preferences {
  let value: unknown
  try {
    value = stored === null ? null : JSON.parse(stored)
  } catch {
    return { ...defaultPreferences }
  }
  if (typeof value !== 'object' || value === null || !('version' in value) || value.version !== 1) {
    return { ...defaultPreferences }
  }
  if (!('preferences' in value) || typeof value.preferences !== 'object' || value.preferences === null) {
    return { ...defaultPreferences }
  }

  const preferences = value.preferences as Record<string, unknown>
  const { locale, timeZone, appearance, palette } = preferences
  return {
    locale: locale === 'en' || locale === 'es' ? locale : defaultPreferences.locale,
    timeZone: typeof timeZone === 'string' && isTimeZone(timeZone) ? timeZone : defaultPreferences.timeZone,
    palette: isPalette(palette) ? palette : defaultPreferences.palette,
    appearance: appearance === 'light' || appearance === 'dark' ? appearance : defaultPreferences.appearance,
  }
}
