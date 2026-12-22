import { paletteIdentity, teams } from '../theme/palettes'
import './teamBadge.css'

interface TeamBadgeProps {
  teamId: string
  fallbackName: string
  displayName?: string
}

export function TeamBadge({ teamId, fallbackName, displayName }: TeamBadgeProps) {
  const team = teams.find(({ id }) => id === teamId)
  return (
    <span className="team-badge">
      <span className="team-monogram" aria-hidden="true">{team?.initials ?? '·'}</span>
      <span>{displayName ?? team?.name ?? fallbackName}</span>
      {team && <span className="team-accent" style={{ backgroundColor: paletteIdentity[team.id][0] }} aria-hidden="true" />}
    </span>
  )
}
