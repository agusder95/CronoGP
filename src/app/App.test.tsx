import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { PreferencesServices } from '../features/settings'
import { App } from './App'
import { routeInfo, validRaceParams } from './routes'

function renderRoute(
  path: string,
  stored?: string,
  denied = false,
  timeZones: PreferencesServices['timeZones'] = () => ['Europe/Madrid'],
) {
  const services: PreferencesServices = {
    storage: {
      read: () => {
        if (denied) throw new Error('Storage denied')
        return stored ?? null
      },
      write: () => {},
    },
    device: () => ({ languages: ['es-AR'], timeZone: 'UTC', dark: false }),
    subscribe: () => () => {},
    timeZones,
    isTimeZone: (zone) => ['UTC', 'Europe/Madrid'].includes(zone),
  }
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App services={services} />
    </MemoryRouter>,
  )
}

test('previews the stored team and selected mode in Settings', () => {
  const stored = JSON.stringify({ version: 1, preferences: { palette: 'alpine', appearance: 'dark' } })
  const html = renderRoute('/settings', stored)
  expect(html).toContain('Vista previa del tema')
  expect(html).toContain('<strong>Alpine</strong><span>Oscuro</span>')
  expect(html).toContain('Selección activa')
})

test('identifies the effective mode when System controls appearance', () => {
  const html = renderRoute('/settings')
  expect(html).toContain('<strong>CronoGP</strong><span>Sistema · Claro</span>')
})

test('renders the CronoGP shell with three destinations and a skip link', () => {
  const html = renderRoute('/races')

  expect(html).toContain('CronoGP')
  expect(html).toMatch(/<h1\b[^>]*>Carreras<\/h1>/)
  expect(html).toContain('Cargando calendario…')
  expect(html).toContain('id="calendar-season"')
  expect(html).toContain('href="#main-content"')
  expect(html).toContain('href="/settings"')
  expect(html.match(/<nav\b/g)).toHaveLength(1)
  expect(html).toContain('aria-current="page" href="/races"')
})

test('renders valid deep detail routes as part of Races and rejects invalid routes', () => {
  const detail = renderRoute('/races/2023/1')
  expect(detail).toContain('Detalle del GP')
  expect(detail).toContain('Cargando el Gran Premio…')
  expect(detail).toContain('aria-current="location" href="/races"')
  expect(detail).toContain('href="/races?season=2023"')
  for (const route of ['/races/2022/1', '/races/2026/0', '/races/2026/text', '/missing']) {
    expect(renderRoute(route)).toContain('Página no encontrada')
    expect(routeInfo(route)).toEqual({ title: 'notFound' })
  }
  expect(routeInfo('/settings/')).toEqual({ title: 'settings', section: '/settings' })
})

test('validates race parameters with the calendar season bounds', () => {
  expect(validRaceParams('2023', '1', 2026)).toBe(true)
  expect(validRaceParams('2026', '24', 2026)).toBe(true)
  for (const season of ['2022', '2027', '02026']) expect(validRaceParams(season, '1', 2026)).toBe(false)
  for (const round of ['01', '0', '-1', '1.5', '9007199254740992']) {
    expect(validRaceParams('2026', round, 2026)).toBe(false)
  }
})

test('renders localized settings and local previews from stored preferences', () => {
  const data = JSON.stringify({ version: 1, preferences: { locale: 'en', timeZone: 'Europe/Madrid', palette: 'alpine' } })
  const html = renderRoute('/settings', data)

  expect(html).toContain('lang="en"')
  expect(html).toMatch(/<h1\b[^>]*>Settings<\/h1>/)
  expect(html).toContain('aria-label="Main navigation"')
  expect(html).toContain('Europe/Madrid')
  expect(html).toContain('Ferrari')
  expect(html).toContain('Alpine')
  expect(html).not.toContain('<img')
})

test('keeps settings operable and announces when browser storage is denied', () => {
  const html = renderRoute('/settings', undefined, true)
  expect(html).toContain('role="status"')
  expect(html).toContain('Los cambios se aplican en esta sesión.')
  expect(html).toContain('<select')
})

test('enumerates time zones only when Settings renders', () => {
  const timeZones = vi.fn(() => ['Europe/Madrid'])
  renderRoute('/races', undefined, false, timeZones)
  expect(timeZones).not.toHaveBeenCalled()
  const html = renderRoute('/settings', undefined, false, timeZones)
  expect(timeZones).toHaveBeenCalledTimes(1)
  expect(html).toContain('<option value="Europe/Madrid">')
})
