import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { messages, type MessageKey } from '../../../shared/i18n/catalog'
import { themeColors } from '../../../shared/theme/palettes'
import { loadPreferences, persistPreferences, type PreferencesServices } from '../application/preferences'
import { resolvePreferences, type Preferences } from '../domain/preferences'

interface PreferencesContextValue {
  preferences: Preferences
  effective: ReturnType<typeof resolvePreferences>
  persistent: boolean
  timeZones: PreferencesServices['timeZones']
  isTimeZone: PreferencesServices['isTimeZone']
  update: (patch: Partial<Preferences>) => void
  t: (key: MessageKey) => string
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children, services }: { children: ReactNode; services: PreferencesServices }) {
  const [{ preferences, persistent }, setSnapshot] = useState(() => loadPreferences(services))
  const [device, setDevice] = useState(() => services.device())
  const effective = resolvePreferences(preferences, device, services.isTimeZone)

  useEffect(() => services.subscribe(() => setDevice(services.device())), [services])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = effective.locale
    root.style.colorScheme = effective.appearance
    root.dataset.appearance = effective.appearance
    root.dataset.palette = effective.palette
    for (const [key, value] of Object.entries(themeColors(effective.palette, effective.appearance))) {
      root.style.setProperty(`--theme-${key}`, value)
    }
  }, [effective.locale, effective.appearance, effective.palette])

  function update(patch: Partial<Preferences>) {
    const next = { ...preferences, ...patch }
    setSnapshot({ preferences: next, persistent: persistPreferences(services.storage, next) })
  }

  const value: PreferencesContextValue = {
    preferences, effective, persistent, timeZones: services.timeZones, isTimeZone: services.isTimeZone, update,
    t: (key) => messages[effective.locale][key],
  }

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const preferences = useContext(PreferencesContext)
  if (preferences === null) throw new Error('PreferencesProvider is missing.')
  return preferences
}
