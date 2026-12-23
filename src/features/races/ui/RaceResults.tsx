import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import type { GrandPrix, ResultRow } from '../../../shared/domain/f1'
import type { Locale, MessageKey } from '../../../shared/i18n/catalog'
import { TeamLogoBadge } from '../../../shared/ui/TeamLogoBadge'
import type { RaceResultsOutcome, RaceResultsSource, ResultsSession } from '../application/loadRaceResults'
import { formatResultDuration, orderedResultRows, qualifyingCuts, resultStatus, sprintGridRows } from './resultPresentation'
import { sessionLabels } from './sessionSchedule'
import { useRaceResults } from './useRaceResults'
import './raceResults.css'

type Translate = (key: MessageKey) => string
export type DetailSection = 'schedule' | 'timing' | 'points'

const resultNotices = {
  available: null,
  partial: 'resultsPartial',
  empty: 'resultsEmpty',
  error: 'resultsError',
  unavailable: 'resultsUnsupported',
} satisfies Record<string, MessageKey | null>

interface ResultTablesProps {
  rows: ResultRow[]
  session: ResultsSession
  season: number
  locale: Locale
  t: Translate
}

const resultLabels = { ...sessionLabels, qualifying: 'resultsQualifyingShort' } as const

function ResultsTable({ id, title, columns, children }: {
  id: string
  title: string
  columns: { label: string; number?: boolean }[]
  children: ReactNode
}) {
  return (
    <div className="gp-results-scroll" role="region" aria-labelledby={id} tabIndex={0}>
      <table className="gp-results-table">
        <caption id={id} className="sr-only">{title}</caption>
        <thead>
          <tr>
            {columns.map(({ label, number }) => (
              <th key={label} className={number ? 'gp-result-number' : undefined} scope="col">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function DurationCell({ value, decimal, missing, gap }: {
  value: number | null; decimal: string; missing: string; gap?: boolean
}) {
  return <td className="gp-result-number">{value === null ? missing : formatResultDuration(value, decimal, gap)}</td>
}

function TimingTable({ rows, session, season, locale, t, cuts }: ResultTablesProps & {
  cuts?: ReturnType<typeof qualifyingCuts>
}) {
  const qualifying = session === 'qualifying'
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find(({ type }) => type === 'decimal')?.value ?? '.'
  const missing = t('resultsMissing')
  const measures = qualifying ? ['Q1', 'Q2', 'Q3'] : [
    t('resultsLaps'), t('resultsElapsed'), t('resultsGap'), t('resultsFastestLap'),
  ]
  const columns = [
    { label: t('resultsPosition'), number: true }, { label: t('resultsDriver') }, { label: t('resultsTeam') },
    ...measures.map((label) => ({ label, number: true })),
    ...(qualifying ? [] : [{ label: t('resultsStatus') }]),
  ]

  return (
    <ResultsTable id={`gp-timing-${session}`} title={`${t('detailTiming')} · ${t(resultLabels[session])}`} columns={columns}>
      {rows.map((row) => (
        <Fragment key={row.driver.id}>
          <tr>
            <td className="gp-result-number">{row.positionText ?? row.position}</td>
            <th scope="row">{row.driver.name}</th>
            <td className="gp-result-team">
              <TeamLogoBadge team={row.constructor} season={season} missing={t('teamUnconfirmed')} />
            </td>
            {qualifying ? (
              <>
                <DurationCell value={row.qualifyingMs?.[0] ?? null} decimal={decimal} missing={missing} />
                <DurationCell value={row.qualifyingMs?.[1] ?? null} decimal={decimal} missing={missing} />
                <DurationCell value={row.qualifyingMs?.[2] ?? null} decimal={decimal} missing={missing} />
              </>
            ) : (
              <>
                <td className="gp-result-number">{row.laps ?? missing}</td>
                <DurationCell value={row.elapsedMs} decimal={decimal} missing={missing} />
                <DurationCell value={row.gapMs} decimal={decimal} missing={missing} gap />
                <DurationCell value={row.fastestLapMs} decimal={decimal} missing={missing} />
                <td>{resultStatus(row.status, t) ?? missing}</td>
              </>
            )}
          </tr>
          {cuts && (cuts.q1 === row.position || cuts.q2 === row.position) && (
            <tr className="gp-qualifying-cut">
              <td colSpan={columns.length}>{t(cuts.q1 === row.position ? 'resultsCutQ1' : 'resultsCutQ2')}</td>
            </tr>
          )}
        </Fragment>
      ))}
    </ResultsTable>
  )
}

function PointsTable({ rows, session, season, locale, t }: ResultTablesProps) {
  const points = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 })
  return (
    <ResultsTable id={`gp-points-${session}`} title={`${t('detailPoints')} · ${t(resultLabels[session])}`} columns={[
      { label: t('resultsPosition'), number: true }, { label: t('resultsDriver') },
      { label: t('detailPoints'), number: true },
    ]}>
      {rows.map(({ driver, constructor: team, position, positionText, eventPoints }) => (
        <tr key={driver.id}>
          <td className="gp-result-number">{positionText ?? position}</td>
          <th scope="row">
            {driver.name}
            <span className="table-driver-teams">
              <TeamLogoBadge team={team} season={season} missing={t('teamUnconfirmed')} />
            </span>
          </th>
          <td className="gp-result-number">{eventPoints === null ? t('resultsMissing') : points.format(eventPoints)}</td>
        </tr>
      ))}
    </ResultsTable>
  )
}

function SprintGrid({ rows, season, t }: Pick<ResultTablesProps, 'rows' | 'season' | 't'>) {
  if (!rows.some((row) => row.gridPosition != null)) {
    return <p className="gp-note" role="status">{t('resultsGridMissing')}</p>
  }
  return (
    <ResultsTable id="gp-sprint-grid" title={t('resultsSprintGrid')} columns={[
      { label: t('resultsPosition'), number: true }, { label: t('resultsDriver') }, { label: t('resultsTeam') },
    ]}>
      {sprintGridRows(rows).map((row) => (
        <tr key={row.driver.id}>
          <td className="gp-result-number">{row.gridPosition ?? t('resultsMissing')}</td>
          <th scope="row">{row.driver.name}</th>
          <td className="gp-result-team">
            <TeamLogoBadge team={row.constructor} season={season} missing={t('teamUnconfirmed')} />
          </td>
        </tr>
      ))}
    </ResultsTable>
  )
}

function SessionBlock({ session, result, pending, quotaWaiting, retry, points, season, locale, t }: {
  session: ResultsSession
  result?: RaceResultsOutcome
  pending: boolean
  quotaWaiting: boolean
  retry: () => void
  points: boolean
  season: number
  locale: Locale
  t: Translate
}) {
  const data = result?.kind === 'available' || result?.kind === 'partial' ? result.data : null
  const rows = data ? orderedResultRows(data.rows) : []
  const qualifying = session === 'qualifying' && !points
  const cuts = qualifying && result?.kind === 'available' ? qualifyingCuts(rows, season) : undefined
  const notice = pending ? 'resultsLoading' : result && resultNotices[result.kind]
  const canRetry = result && result.kind !== 'available'

  return (
    <div className="gp-result-block">
      <h3>{t(resultLabels[session])}</h3>
      <p className="sr-only" role="status">
        {notice ? t(notice) : result?.kind === 'available' && t('resultsLoaded')}
      </p>
      {(notice || quotaWaiting && canRetry) && (
        <div className="gp-note">
          {notice && <p aria-hidden="true">{t(notice)}</p>}
          {quotaWaiting && canRetry && <p>{t('calendarQuota')}</p>}
        </div>
      )}
      {rows.length > 0 && (points
        ? <PointsTable rows={rows} session={session} season={season} locale={locale} t={t} />
        : <TimingTable rows={rows} session={session} season={season} locale={locale} t={t} cuts={cuts} />)}
      {qualifying && data && !cuts?.q1 && <p className="gp-cut-note">{t('resultsUnconfirmedQ1')}</p>}
      {qualifying && data && !cuts?.q2 && <p className="gp-cut-note">{t('resultsUnconfirmedQ2')}</p>}
      {canRetry && <button type="button" className="gp-results-action" disabled={pending || quotaWaiting}
        onClick={retry}>{t(result.kind === 'empty' ? 'resultsRefresh' : 'resultsRetry')}</button>}
    </div>
  )
}

export function RaceResults({ race, locale, t, source, section, mobile }: {
  race: GrandPrix | null
  locale: Locale
  t: Translate
  source: RaceResultsSource
  section: DetailSection
  mobile: boolean
}) {
  const timing = useRef<HTMLElement>(null)
  const points = useRef<HTMLElement>(null)
  const { sessions, quotaWaiting, request } = useRaceResults(race?.season ?? 0, race?.round ?? 0, source)
  const hasSprint = race?.sessions.some(({ kind }) => kind === 'sprint' || kind === 'sprintQualifying') ?? false

  useEffect(() => {
    if (!race) return
    function load(target: 'timing' | 'points') {
      request('race')
      if (target === 'timing') request('qualifying')
      if (hasSprint) request('sprint')
    }
    if (section !== 'schedule') load(section)
    if (mobile) return
    if (typeof IntersectionObserver === 'undefined') {
      load(section === 'points' ? 'points' : 'timing')
      return
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          load(entry.target === points.current ? 'points' : 'timing')
          observer.unobserve(entry.target)
        }
      }
    })
    if (timing.current) observer.observe(timing.current)
    if (points.current) observer.observe(points.current)
    return () => observer.disconnect()
  }, [hasSprint, mobile, race, request, section])

  const sprint = sessions.sprint?.result
  const gridRows = sprint?.kind === 'available' || sprint?.kind === 'partial' ? sprint.data.rows : []
  const timingOrder: ResultsSession[] = hasSprint ? ['race', 'qualifying', 'sprint'] : ['race', 'qualifying']
  const pointsOrder: ResultsSession[] = hasSprint ? ['race', 'sprint'] : ['race']

  function block(session: ResultsSession, pointsMode: boolean) {
    const load = sessions[session]
    return (
      <SessionBlock key={session} session={session} result={load?.result} pending={load?.pending ?? false}
        quotaWaiting={quotaWaiting} retry={() => request(session, true)} points={pointsMode}
        season={race?.season ?? 0} locale={locale} t={t} />
    )
  }

  return (
    <>
      <section ref={timing} id="gp-panel-timing" className="gp-section" hidden={mobile && section !== 'timing'}
        role={mobile ? 'tabpanel' : undefined} tabIndex={mobile ? 0 : undefined}
        aria-labelledby={mobile ? 'gp-tab-timing' : 'gp-timing-title'}>
        <h2 id="gp-timing-title">{t('detailTiming')}</h2>
        {race ? (
          <>
            {timingOrder.map((session) => block(session, false))}
            {hasSprint && (
              <div className="gp-result-block">
                <h3>{t('resultsSprintGrid')}</h3>
                {gridRows.length > 0 ? <SprintGrid rows={gridRows} season={race.season} t={t} />
                  : <p className="gp-note">{t(sessions.sprint?.pending ? 'resultsLoading' : 'resultsGridMissing')}</p>}
              </div>
            )}
          </>
        ) : <p className="gp-note">{t('resultsNeedGrandPrix')}</p>}
      </section>
      <section ref={points} id="gp-panel-points" className="gp-section" hidden={mobile && section !== 'points'}
        role={mobile ? 'tabpanel' : undefined} tabIndex={mobile ? 0 : undefined}
        aria-labelledby={mobile ? 'gp-tab-points' : 'gp-points-title'}>
        <h2 id="gp-points-title">{t('detailPoints')}</h2>
        {race ? (
          <>
            {pointsOrder.map((session) => block(session, true))}
            <div className="gp-result-block">
              <h3>{t('resultsQualifyingShort')}{hasSprint ? ' / QS' : ''}</h3>
              <p className="gp-note">{t('resultsNotScored')}</p>
            </div>
          </>
        ) : <p className="gp-note">{t('resultsPointsPrompt')}</p>}
      </section>
    </>
  )
}

