import genericLogo from '../../assets/logos-f1/white/generic.png'
import type { TeamIdentity } from '../domain/f1'
import { teamLogo } from './teamLogos'
import './teamBadge.css'

export function TeamLogoBadge({ team, season, missing }: {
  team: TeamIdentity | null
  season: number
  missing: string
}) {
  const mark = team ? teamLogo(team.id, season) : undefined
  const logo = mark?.url ?? genericLogo
  return (
    <span className="table-team">
      <img key={logo} className="table-team-logo" src={logo} alt="" loading="lazy" width={32} height={32}
        onError={({ currentTarget }) => {
          if (currentTarget.getAttribute('src') === genericLogo) currentTarget.style.visibility = 'hidden'
          else currentTarget.src = genericLogo
        }} />
      <span className="table-team-name">{team?.name ?? missing}</span>
      {mark && (
        <span className="table-team-accent" aria-hidden="true" style={{ backgroundColor: mark.accent }} />
      )}
    </span>
  )
}
