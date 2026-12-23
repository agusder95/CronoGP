import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { ChampionshipPage } from '../features/championship/ui/ChampionshipPage'
import * as championship from '../features/championship/ui/useChampionship'
import { RaceResults } from '../features/races/ui/RaceResults'
import * as results from '../features/races/ui/useRaceResults'
import type { GrandPrix, ResultRow } from '../shared/domain/f1'
import { messages, type MessageKey } from '../shared/i18n/catalog'

vi.mock('../features/championship/ui/useChampionship')
vi.mock('../features/races/ui/useRaceResults')

const ferrari = { id: 'ferrari', name: 'Scuderia Ferrari' }
const williams = { id: 'williams', name: 'Williams Racing' }
const driver = { id: 'example', name: 'Sample Driver' }

test('renders the constructor from each standings row and all teams under each driver', () => {
  const row = { position: 1, championshipPoints: 25, positionText: null }
  for (const kind of ['drivers', 'constructors'] as const) {
    vi.mocked(championship.useChampionship).mockReturnValue({
      pending: false, quotaWaiting: false, refresh: vi.fn(),
      result: { kind: 'available', data: {
        kind, season: 2025, throughRound: 1,
        rows: [{ ...row, ...(kind === 'drivers'
          ? { competitor: driver, constructors: [williams, ferrari] }
          : { competitor: ferrari }) }],
      } },
    })
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ChampionshipPage season={2025} seasons={[2025]} kind={kind} locale="es" t={(key) => messages.es[key]}
          source={vi.fn()} selectSeason={vi.fn()} categoryHref={(category) => '/' + category} />
      </MemoryRouter>,
    )
    expect(html).toContain('Scuderia Ferrari')
    expect(html).toContain('ferrari.png')
    expect(html).not.toContain('team-monogram')
    if (kind === 'drivers') {
      expect(html).toMatch(/Sample Driver.*Williams Racing.*Scuderia Ferrari/)
      expect(html).toContain('williams.png')
    }
  }
})

const grandPrix: GrandPrix = {
  id: '2025-2', season: 2025, round: 2, name: 'Test GP', date: '2025-03-23', status: 'finished',
  circuit: { id: 'test', name: 'Test Circuit' }, sessions: [],
}
const resultRow: ResultRow = {
  driver, constructor: ferrari, position: 1, positionText: null, status: null, laps: null,
  elapsedMs: null, gapMs: null, fastestLapMs: null, qualifyingMs: null, eventPoints: 25, gridPosition: 3,
}

test.each([
  { sprint: false, locale: 'en' },
  { sprint: true, locale: 'es' },
] as const)('renders local logos in every applicable GP table ($locale, sprint=$sprint)', ({ sprint, locale }) => {
  const t = (key: MessageKey) => messages[locale][key]
  const sessions = Object.fromEntries((['race', 'qualifying', 'sprint'] as const).map((kind) => [
    kind, { pending: false, result: { kind: 'available', data: {
      raceId: grandPrix.id, kind, rows: [{ ...resultRow, constructor: kind === 'sprint' ? williams : ferrari }],
    } } },
  ]))
  vi.mocked(results.useRaceResults).mockReturnValue({ request: vi.fn(), quotaWaiting: false, sessions })
  const race = { ...grandPrix, sessions: sprint ? [{ kind: 'sprint' as const, date: grandPrix.date, startsAt: null }] : [] }
  const html = renderToStaticMarkup(
    <RaceResults race={race} locale={locale} t={t} source={vi.fn()} section="timing" mobile={false} />,
  )
  const tables = [...html.matchAll(/<table\b[^>]*>.*?<\/table>/g)].map(([table]) => table)
  for (const id of ['gp-timing-race', 'gp-timing-qualifying', 'gp-points-race']) {
    expect(tables.find((table) => table.includes(id))).toMatch(/ferrari\.png.*Scuderia Ferrari/)
  }
  for (const id of ['gp-timing-sprint', 'gp-sprint-grid', 'gp-points-sprint']) {
    const table = tables.find((entry) => entry.includes(id))
    if (sprint) expect(table).toMatch(/williams\.png.*Williams Racing/)
    else expect(table).toBeUndefined()
  }
})
