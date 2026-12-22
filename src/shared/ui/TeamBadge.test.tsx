import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { teams } from '../theme/palettes'
import { TeamBadge } from './TeamBadge'

test('renders visible team names and local marks without images or network URLs', () => {
  for (const team of teams) {
    const html = renderToStaticMarkup(<TeamBadge teamId={team.id} fallbackName="Escudería" />)
    expect(html).toContain(team.initials)
    expect(html).toContain(team.name)
    expect(html).toContain('team-accent')
    expect(html).not.toMatch(/https?:|<img/)
  }
})

test('renders the supplied accessible fallback for an unregistered team', () => {
  const html = renderToStaticMarkup(<TeamBadge teamId="future" fallbackName="Future Team" />)
  expect(html).toContain('Future Team')
  expect(html).toContain('team-monogram')
  expect(html).not.toContain('team-accent')
})

test('uses the published name with the existing local mark when requested', () => {
  const html = renderToStaticMarkup(
    <TeamBadge teamId="red_bull" fallbackName="Red Bull" displayName="Red Bull Racing" />,
  )
  expect(html).toContain('Red Bull Racing')
  expect(html).toContain('RB')
  expect(html).toContain('team-accent')
  expect(html).toContain('background-color:#15213f')
})
