import { useMemo } from 'react'
import { Link } from 'react-router'
import type { ChampionshipKind } from '../../../shared/domain/f1'
import type { Locale, MessageKey } from '../../../shared/i18n/catalog'
import { TeamLogoBadge } from '../../../shared/ui/TeamLogoBadge'
import type { ChampionshipSource } from '../application/loadChampionship'
import { useChampionship } from './useChampionship'
import './championship.css'

const categories = [
  { kind: 'drivers', label: 'championshipDrivers' },
  { kind: 'constructors', label: 'championshipConstructors' },
] as const

const statusLabels = new Map<string, MessageKey>([
  ['E', 'championshipExcluded'],
  ['D', 'championshipDisqualified'],
  ['-', 'championshipIneligible'],
])

interface ChampionshipPageProps {
  season: number
  seasons: readonly number[]
  kind: ChampionshipKind
  locale: Locale
  t: (key: MessageKey) => string
  source: ChampionshipSource
  selectSeason: (season: number) => void
  categoryHref: (kind: ChampionshipKind) => string
}

function cutoffLabel(round: number | null, t: ChampionshipPageProps['t'], numbers: Intl.NumberFormat) {
  if (round === null) return t('championshipUnknownRound')
  if (round === 0) return t('championshipRoundZero')
  return `${t('championshipThrough')} ${numbers.format(round)}`
}

export function ChampionshipPage({
  season, seasons, kind, locale, t, source, selectSeason, categoryHref,
}: ChampionshipPageProps) {
  const { result, pending, quotaWaiting, refresh } = useChampionship(season, kind, source)
  const data = result?.kind === 'available' || result?.kind === 'partial' ? result.data : null
  const rows = useMemo(() => data ? [...data.rows].sort((a, b) => a.position - b.position) : [], [data])
  const numbers = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 20 }), [locale])
  const constructors = kind === 'constructors'
  const missingTeam = t('teamUnconfirmed')
  const category = t(constructors ? 'championshipConstructors' : 'championshipDrivers')
  const context = `${category} · ${t('calendarSeason')} ${season}`
  const cutoff = data ? cutoffLabel(data.throughRound, t, numbers) : null
  const notice = result?.kind === 'partial' ? t('championshipPartial')
    : result?.kind === 'error' ? t('championshipError')
      : result?.kind === 'empty' ? t('championshipEmpty') : null
  const progress = pending && t('championshipLoading')
  const quota = quotaWaiting && t('calendarQuota')
  const refreshLabel = t(result?.kind === 'partial' || result?.kind === 'error' ? 'championshipRetry' : 'championshipRefresh')
  const announcement = [context, progress || notice || (data && t('championshipLoaded')), quota, cutoff]
    .filter(Boolean).join(' · ')

  return (
    <section className="section-page championship-page" aria-labelledby="championship-title">
      <h1 id="championship-title">{t('championship')}</h1>
      <div className="championship-controls">
        <nav className="championship-categories" aria-label={t('championshipCategory')}>
          {categories.map((item) => (
            <Link key={item.kind} to={categoryHref(item.kind)} replace={item.kind === kind}
              aria-current={item.kind === kind ? 'page' : undefined}>{t(item.label)}</Link>
          ))}
        </nav>
        <div className="championship-actions">
          <label htmlFor="championship-season">{t('calendarSeason')}</label>
          <select id="championship-season" value={season} onChange={(event) => selectSeason(Number(event.target.value))}>
            {seasons.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <button type="button" aria-disabled={pending || quotaWaiting} onClick={refresh}>{refreshLabel}</button>
        </div>
      </div>
      <p className="championship-context">{context}{cutoff && ` · ${cutoff}`}</p>
      <p className="sr-only" role="status" aria-atomic="true">{announcement}</p>
      {(progress || notice || quota) && (
        <div className="championship-notice" aria-hidden="true">
          {progress && <p>{progress}</p>}
          {notice && <p>{notice}</p>}
          {quota && <p>{quota}</p>}
        </div>
      )}
      {rows.length > 0 && (
        <div className="championship-standings">
          <table>
            <caption className="sr-only">{context}{cutoff && ` · ${cutoff}`}</caption>
            <thead>
              <tr>
                <th scope="col" className="championship-position">{t('resultsPosition')}</th>
                <th scope="col">{t(constructors ? 'championshipConstructor' : 'championshipDriver')}</th>
                <th scope="col" className="championship-points">{t('championshipPoints')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ competitor, constructors: driverTeams, position, positionText, championshipPoints }) => {
                const status = positionText && statusLabels.get(positionText)
                return (
                  <tr key={competitor.id}>
                    <td className="championship-position">
                      {positionText ?? position}
                      {status && <span className="championship-position-status">{t(status)}</span>}
                    </td>
                    <th scope="row">
                      {constructors ? (
                        <TeamLogoBadge team={competitor} season={season} missing={missingTeam} />
                      ) : (
                        <>
                          {competitor.name}
                          {driverTeams?.length ? (
                            <ul className="table-driver-teams" role="list">
                              {driverTeams.map((team) => (
                                <li key={team.id}><TeamLogoBadge team={team} season={season} missing={missingTeam} /></li>
                              ))}
                            </ul>
                          ) : (
                            <span className="table-driver-teams">
                              <TeamLogoBadge team={null} season={season} missing={missingTeam} />
                            </span>
                          )}
                        </>
                      )}
                    </th>
                    <td className="championship-points">{numbers.format(championshipPoints)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
