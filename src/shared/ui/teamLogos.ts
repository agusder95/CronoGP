import alpine from '../../assets/logos-f1/white/alpine.png'
import astonMartin from '../../assets/logos-f1/white/aston-martin.png'
import audi from '../../assets/logos-f1/white/audi.png'
import cadillac from '../../assets/logos-f1/white/cadillac.png'
import ferrari from '../../assets/logos-f1/white/ferrari.png'
import haas from '../../assets/logos-f1/white/haas.png'
import mclaren from '../../assets/logos-f1/white/mclaren.png'
import mercedes from '../../assets/logos-f1/white/mercedes.png'
import racingBulls from '../../assets/logos-f1/white/racing-bulls.png'
import redBull from '../../assets/logos-f1/white/red-bull.png'
import williams from '../../assets/logos-f1/white/williams.png'
import { paletteIdentity } from '../theme/palettes'

interface TeamLogo {
  url: string
  accent: string
  firstSeason: number
}

const logos = new Map<string, TeamLogo>([
  ['alpine', { url: alpine, accent: paletteIdentity.alpine[0], firstSeason: 2023 }],
  ['aston_martin', { url: astonMartin, accent: paletteIdentity.aston_martin[0], firstSeason: 2023 }],
  ['audi', { url: audi, accent: '#ee2839', firstSeason: 2026 }],
  ['cadillac', { url: cadillac, accent: '#b3a58c', firstSeason: 2026 }],
  ['ferrari', { url: ferrari, accent: paletteIdentity.ferrari[0], firstSeason: 2023 }],
  ['haas', { url: haas, accent: '#e6293c', firstSeason: 2023 }],
  ['mclaren', { url: mclaren, accent: paletteIdentity.mclaren[0], firstSeason: 2023 }],
  ['mercedes', { url: mercedes, accent: paletteIdentity.mercedes[0], firstSeason: 2023 }],
  ['rb', { url: racingBulls, accent: '#5272f7', firstSeason: 2025 }],
  ['red_bull', { url: redBull, accent: paletteIdentity.red_bull[0], firstSeason: 2023 }],
  ['williams', { url: williams, accent: '#36a2ef', firstSeason: 2023 }],
])

export function teamLogo(id: string | null, season: number): TeamLogo | undefined {
  const logo = id === null ? undefined : logos.get(id)
  return logo && season >= logo.firstSeason && season <= 2026 ? logo : undefined
}
