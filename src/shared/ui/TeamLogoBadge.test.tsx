import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { TeamLogoBadge } from './TeamLogoBadge'

const missing = 'Escudería sin confirmar'

test('uses a local decorative PNG and renders the published name once', () => {
  const html = renderToStaticMarkup(
    <TeamLogoBadge team={{ id: 'red_bull', name: 'Oracle Red Bull Racing' }} season={2025} missing={missing} />,
  )
  expect(html.match(/Oracle Red Bull Racing/g)).toHaveLength(1)
  expect(html).toMatch(/class="table-team-logo" src="[^"]+red-bull\.png" alt=""/)
  expect(html).toContain('background-color:#15213f')
  expect(html).not.toContain('team-monogram')
})

test.each([
  { id: 'rb', season: 2024 },
  { id: 'audi', season: 2025 },
  { id: 'ferrari', season: 2027 },
  { id: 'sauber', season: 2025 },
  { id: null, season: 2025 },
  { id: 'https://other.test/logo.png', season: 2025 },
])('uses the generic logo and preserves the name outside confirmed coverage ($id, $season)', ({ id, season }) => {
  const html = renderToStaticMarkup(<TeamLogoBadge team={{ id, name: 'Reported team' }} season={season} missing={missing} />)
  expect(html).toContain('Reported team')
  expect(html).toMatch(/src="[^"]+generic\.png" alt=""/)
  expect(html).not.toContain('table-team-accent')
})

test('uses the generic logo and localized fallback when the identity is absent', () => {
  const html = renderToStaticMarkup(<TeamLogoBadge team={null} season={2025} missing={missing} />)
  expect(html).toContain(missing)
  expect(html).toContain('generic.png')
})
