import { defaultPreferences, parsePreferences, type DevicePreferences, type Preferences } from '../domain/preferences'

export const preferencesKey = 'cronogp.preferences'

export interface PreferenceStorage {
  read(key: string): string | null
  write(key: string, value: string): void
}

export interface PreferencesServices {
  storage: PreferenceStorage
  device(): DevicePreferences
  subscribe(listener: () => void): () => void
  timeZones(): string[] | null
  isTimeZone(zone: string): boolean
}

export function loadPreferences(services: PreferencesServices) {
  try {
    return {
      preferences: parsePreferences(services.storage.read(preferencesKey), services.isTimeZone),
      persistent: true,
    }
  } catch {
    return { preferences: { ...defaultPreferences }, persistent: false }
  }
}

export function persistPreferences(storage: PreferenceStorage, preferences: Preferences): boolean {
  try {
    storage.write(preferencesKey, JSON.stringify({ version: 1, preferences }))
    return true
  } catch {
    return false
  }
}
