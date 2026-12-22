export const teams = [
  { id: 'ferrari', name: 'Ferrari', initials: 'FE' },
  { id: 'mercedes', name: 'Mercedes', initials: 'ME' },
  { id: 'mclaren', name: 'McLaren', initials: 'MC' },
  { id: 'red_bull', name: 'Red Bull', initials: 'RB' },
  { id: 'aston_martin', name: 'Aston Martin', initials: 'AM' },
  { id: 'alpine', name: 'Alpine', initials: 'AL' },
] as const

export type TeamId = typeof teams[number]['id']
export type PaletteId = 'base' | TeamId
export type ResolvedAppearance = 'light' | 'dark'

const accents: Record<PaletteId, Record<ResolvedAppearance, string>> = {
  base: { light: '#be0804', dark: '#ff746c' },
  ferrari: { light: '#ad0024', dark: '#ff788d' },
  mercedes: { light: '#00685b', dark: '#27f4d2' },
  mclaren: { light: '#8a4100', dark: '#ff9c39' },
  red_bull: { light: '#15213f', dark: '#fdd900' },
  aston_martin: { light: '#00665e', dark: '#cedc00' },
  alpine: { light: '#005b9e', dark: '#63bcff' },
}

// Reference swatches stay exact. Interface accents are tuned for readable text and focus.
export const paletteIdentity = {
  base: ['#e10600', '#15151b', '#ffffff'],
  ferrari: ['#e8002d', '#fff200'],
  mercedes: ['#27f4d2', '#c0c0c0', '#000000'],
  mclaren: ['#ff8000', '#222222'],
  red_bull: ['#15213f', '#e30118', '#fdd900'],
  aston_martin: ['#00665e', '#cedc00'],
  alpine: ['#0090ff', '#ff87bc', '#061a4d'],
} as const satisfies Record<PaletteId, readonly [string, string, ...string[]]>

const surfaces = {
  light: {
    page: '#f2f2f4', panel: '#ffffff', control: '#e7e7eb', text: '#15151b',
    muted: '#54545e', border: '#71717d', onAccent: '#ffffff',
  },
  dark: {
    page: '#15151b', panel: '#292930', control: '#35353e', text: '#ffffff',
    muted: '#c1c1cc', border: '#9696a4', onAccent: '#15151b',
  },
} as const

function tint(surface: string, identity: string, amount: number): string {
  const channels = [1, 3, 5].map((index) => {
    const neutral = Number.parseInt(surface.slice(index, index + 2), 16)
    const team = Number.parseInt(identity.slice(index, index + 2), 16)
    return Math.round(neutral + (team - neutral) * amount).toString(16).padStart(2, '0')
  })
  return `#${channels.join('')}`
}

export function isPalette(value: unknown): value is PaletteId {
  return value === 'base' || teams.some(({ id }) => id === value)
}

export function paletteAccent(palette: PaletteId, mode: ResolvedAppearance): string {
  return accents[palette][mode]
}

export function themeColors(palette: PaletteId, mode: ResolvedAppearance) {
  const base = surfaces[mode]
  const accent = paletteAccent(palette, mode)
  if (palette === 'base') return { ...base, selected: base.control, accent }
  const [primary] = paletteIdentity[palette]
  return {
    ...base,
    page: tint(base.page, primary, .08),
    panel: tint(base.panel, primary, .04),
    control: tint(base.control, primary, .10),
    selected: tint(base.control, primary, .12),
    accent,
  }
}
