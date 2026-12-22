import { expect, test, vi } from 'vitest'
import { formatLocalTime, messages } from '../../../shared/i18n/catalog'
import { defaultPreferences, parsePreferences, resolvePreferences } from '../domain/preferences'
import { isBrowserTimeZone } from '../data/browserPreferences'
import { loadPreferences, persistPreferences, preferencesKey, type PreferencesServices } from './preferences'

const device = { languages: ['fr-FR', 'en-AU', 'es-AR'], timeZone: 'America/Argentina/Buenos_Aires', dark: true }

test('uses the first supported device locale and valid device zone', () => {
  expect(resolvePreferences(defaultPreferences, device, isBrowserTimeZone)).toEqual({
    locale: 'en', timeZone: device.timeZone, appearance: 'dark', palette: 'base',
  })
  expect(resolvePreferences(defaultPreferences, { languages: ['fr-FR'], timeZone: 'bad', dark: false }, isBrowserTimeZone))
    .toEqual({ locale: 'es', timeZone: 'UTC', appearance: 'light', palette: 'base' })
})

test('manual preferences take precedence, independent of the device', () => {
  const preferences = { locale: 'es', timeZone: 'Asia/Tokyo', palette: 'alpine', appearance: 'light' } as const
  expect(resolvePreferences(preferences, device, isBrowserTimeZone)).toEqual(preferences)
  expect(isBrowserTimeZone('+02:00')).toBe(false)
  expect(isBrowserTimeZone('Asia/Tokyo')).toBe(true)
})

test.each([null, '{broken', '{"version":42,"preferences":{"locale":"en"}}'])(
  'uses defaults for an absent, corrupt or incompatible record',
  (input) => expect(parsePreferences(input, isBrowserTimeZone)).toEqual(defaultPreferences),
)

test('validates fields independently and restores explicit preferences on reload', () => {
  const preferences = { locale: 'en', timeZone: 'Europe/Madrid', palette: 'alpine', appearance: 'dark' } as const
  const storage = { read: vi.fn<PreferencesServices['storage']['read']>(), write: vi.fn() }
  const services: PreferencesServices = {
    storage, device: () => device, subscribe: () => () => {}, timeZones: () => [], isTimeZone: isBrowserTimeZone,
  }
  expect(persistPreferences(storage, preferences)).toBe(true)
  const [key, record] = storage.write.mock.calls[0]
  expect(key).toBe(preferencesKey)
  storage.read.mockReturnValueOnce(record).mockReturnValueOnce(JSON.stringify({
    version: 1, preferences: { ...preferences, appearance: 'invalid', timeZone: '+01:00' },
  }))
  expect(loadPreferences(services)).toEqual({ preferences, persistent: true })
  expect(loadPreferences(services)).toEqual({
    preferences: { ...preferences, appearance: 'system', timeZone: 'auto' },
    persistent: true,
  })
})

test('recovers from storage read and write exceptions without dropping the pending preferences object', () => {
  const fail = () => { throw new Error('Storage denied') }
  const services: PreferencesServices = {
    storage: { read: fail, write: fail },
    device: () => device, subscribe: () => () => {}, timeZones: () => null, isTimeZone: isBrowserTimeZone,
  }
  expect(loadPreferences(services)).toEqual({ preferences: defaultPreferences, persistent: false })
  const pending = { ...defaultPreferences, locale: 'en' } as const
  expect(persistPreferences(services.storage, pending)).toBe(false)
  expect(resolvePreferences(pending, device, isBrowserTimeZone).locale).toBe('en')
})

test('formats the same instant in both chosen zones and keeps catalogs aligned', () => {
  const instant = new Date('2025-03-09T07:30:00.000Z')
  expect(formatLocalTime(instant, 'es', 'UTC')).not.toBe(formatLocalTime(instant, 'es', 'America/New_York'))
  expect(instant.toISOString()).toBe('2025-03-09T07:30:00.000Z')
  expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.es).sort())
})
