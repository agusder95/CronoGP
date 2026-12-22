import { expect, test } from 'vitest'
import { paletteIdentity, teams, themeColors } from './palettes'

function luminance(color: string) {
  const values = [1, 3, 5].map((index) => {
    const component = Number.parseInt(color.slice(index, index + 2), 16) / 255
    return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2]
}

function contrast(first: string, second: string) {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function tableHeader(text: string, panel: string) {
  // Matches the sRGB mixture used in the schedule and standings headers.
  return '#' + [1, 3, 5].map((index) => {
    const foreground = Number.parseInt(text.slice(index, index + 2), 16)
    const background = Number.parseInt(panel.slice(index, index + 2), 16)
    return Math.round(foreground * .05 + background * .95).toString(16).padStart(2, '0')
  }).join('')
}

const combinations = (['base', ...teams.map(({ id }) => id)] as const).flatMap(
  (palette) => (['light', 'dark'] as const).map((mode) => [palette, mode] as const),
)

test.each(combinations)('meets text and control contrast in %s / %s', (palette, mode) => {
  const colors = themeColors(palette, mode)
  for (const surface of [colors.page, colors.panel, colors.control, colors.selected]) {
    for (const text of [colors.text, colors.muted, colors.accent]) {
      expect(contrast(text, surface)).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(colors.border, surface)).toBeGreaterThanOrEqual(3)
  }
  expect(contrast(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(4.5)
  expect(contrast(colors.text, tableHeader(colors.text, colors.panel))).toBeGreaterThanOrEqual(4.5)
})

test.each(['light', 'dark'] as const)('each %s team has its own page, panel and control colors', (mode) => {
  const colors = ['base', ...teams.map(({ id }) => id)] as const
  const themes = colors.map((id) => themeColors(id, mode))
  for (const role of ['page', 'panel', 'control'] as const) {
    expect(new Set(themes.map((theme) => theme[role])).size).toBe(themes.length)
  }
  for (const theme of themes.slice(1)) expect(theme.selected).not.toBe(theme.control)
})

test('uses the reference neutral surfaces and accessible application accents for CronoGP', () => {
  expect(themeColors('base', 'light')).toEqual({
    page: '#f2f2f4', panel: '#ffffff', control: '#e7e7eb', selected: '#e7e7eb',
    text: '#15151b', muted: '#54545e', border: '#71717d', onAccent: '#ffffff', accent: '#be0804',
  })
  expect(themeColors('base', 'dark')).toEqual({
    page: '#15151b', panel: '#292930', control: '#35353e', selected: '#35353e',
    text: '#ffffff', muted: '#c1c1cc', border: '#9696a4', onAccent: '#15151b', accent: '#ff746c',
  })
})

test('separates reference colors from interactive ink and surface colors', () => {
  expect(paletteIdentity.mclaren).toEqual(['#ff8000', '#222222'])
  expect(paletteIdentity.red_bull).toEqual(['#15213f', '#e30118', '#fdd900'])
  expect(paletteIdentity.alpine).toEqual(['#0090ff', '#ff87bc', '#061a4d'])
  expect(themeColors('mclaren', 'light').accent).not.toBe(paletteIdentity.mclaren[0])
})
