import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEventHandler } from 'react'
import { Link } from 'react-router'
import type { ScheduledSession } from '../../../shared/domain/f1'
import type { Locale, MessageKey } from '../../../shared/i18n/catalog'
import { loadRaceDetail, mergeRaceDetailRetry, type RaceDetailResult, type RaceDetailSource } from '../application/loadRaceDetail'
import type { RaceResultsSource } from '../application/loadRaceResults'
import { RaceResults, type DetailSection } from './RaceResults'
import { sessionLabels, sessionSchedule } from './sessionSchedule'
import './raceDetail.css'

interface RaceDetailProps {
  season: number
  round: number
  locale: Locale
  timeZone: string
  t: (key: MessageKey) => string
  source: RaceDetailSource
  resultsSource: RaceResultsSource
  section: DetailSection
  selectSection: (section: DetailSection) => void
  backHref: string
  onBack?: MouseEventHandler<HTMLAnchorElement>
}

interface DetailSnapshot {
  result: RaceDetailResult | null
  pending: boolean
}

function useRaceDetail({ season, round, source }: Pick<RaceDetailProps, 'season' | 'round' | 'source'>) {
  const [snapshot, setSnapshot] = useState<DetailSnapshot>({ result: null, pending: true })
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const { result, pending } = snapshot
  const retryAt = result?.kind === 'partial' || result?.kind === 'error' ? result.retryAt ?? 0 : 0

  useEffect(() => {
    const controller = new AbortController()
    void Promise.resolve().then(() => {
      return loadRaceDetail(source, season, round, controller.signal, (next) => {
        setNow(Date.now())
        setSnapshot((previous) => ({ result: mergeRaceDetailRetry(previous.result, next), pending: false }))
      })
    })
    return () => controller.abort()
  }, [season, round, source, attempt])

  useEffect(() => {
    if (!retryAt) return
    let timer: number
    function update() {
      window.clearTimeout(timer)
      const current = Date.now()
      setNow(current)
      if (current < retryAt) timer = window.setTimeout(update, Math.min(retryAt - current, 2_147_483_647))
    }
    update()
    window.addEventListener('focus', update)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', update)
    }
  }, [retryAt])

  function retry(focus: () => void) {
    if (pending || retryAt > Date.now()) return
    focus()
    setSnapshot((previous) => ({ ...previous, pending: true }))
    setAttempt((previous) => previous + 1)
  }

  return { result, pending, retry, quotaWaiting: retryAt > now }
}

const noSessions: readonly ScheduledSession[] = []

const mobileQuery = '(width < 768px)'
function onViewportChange(callback: () => void) {
  const media = window.matchMedia(mobileQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

const tabs = [
  { id: 'schedule', label: 'detailSchedule' },
  { id: 'timing', label: 'detailTiming' },
  { id: 'points', label: 'detailPoints' },
] as const

function DetailTabs({ section, selectSection, t }: Pick<RaceDetailProps, 'section' | 'selectSection' | 't'>) {
  const [focused, setFocused] = useState<DetailSection | null>(null)
  return (
    <div className="gp-tabs" role="tablist" aria-label={t('detailSections')}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null) }}>
      {tabs.map(({ id, label }, index) => (
        <button key={id} id={`gp-tab-${id}`} type="button" role="tab" aria-selected={section === id}
          aria-controls={`gp-panel-${id}`} tabIndex={(focused ?? section) === id ? 0 : -1}
          onFocus={() => setFocused(id)} onClick={() => selectSection(id)}
          onKeyDown={(event) => {
            const positions: Record<string, number> = {
              ArrowRight: (index + 1) % tabs.length,
              ArrowLeft: (index + tabs.length - 1) % tabs.length,
              Home: 0,
              End: tabs.length - 1,
            }
            const next = positions[event.key]
            if (next === undefined) return
            event.preventDefault()
            document.getElementById(`gp-tab-${tabs[next].id}`)?.focus()
          }}>{t(label)}</button>
      ))}
    </div>
  )
}

export function RaceDetailPage({
  season, round, locale, timeZone, t, source, resultsSource, section, selectSection, backHref, onBack,
}: RaceDetailProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  const mobile = useSyncExternalStore(onViewportChange, () => window.matchMedia(mobileQuery).matches, () => false)
  const { result, pending, retry, quotaWaiting } = useRaceDetail({ season, round, source })
  const race = result?.kind === 'available' || result?.kind === 'partial' ? result.data : null
  const sessions = race?.sessions ?? noSessions
  const schedule = useMemo(() => sessionSchedule(sessions, locale, timeZone), [sessions, locale, timeZone])
  const issue = result?.kind === 'partial' ? t('detailPartial') : result?.kind === 'error' ? t('detailError') : null
  const progress = pending && t('detailLoading')
  const empty = result?.kind === 'empty' && t('detailEmpty')
  const noSchedule = !!race && !schedule.length && t('detailScheduleEmpty')
  const quota = quotaWaiting && t('calendarQuota')
  const announcement = [progress, empty, issue, quota, noSchedule].filter(Boolean).join(' ')
    || (race && t('detailLoaded'))

  useEffect(() => {
    if (mobile || !race || section === 'schedule') return
    const panel = document.getElementById(`gp-panel-${section}`)
    panel?.scrollIntoView()
  }, [mobile, race, section])

  return (
    <section className="section-page gp-detail" aria-labelledby="race-detail-title">
      <header className="gp-header">
        <Link className="gp-link gp-back" to={backHref} onClick={onBack}>{t('backToRaces')}</Link>
        <h1 id="race-detail-title" ref={heading} tabIndex={-1}>{race?.name ?? t('raceDetail')}</h1>
        {race && <p>{race.circuit.name} · {t('calendarSeason')} {race.season} · {t('detailRound')} {race.round}</p>}
      </header>

      {mobile && <DetailTabs section={section} selectSection={selectSection} t={t} />}
      <p className="sr-only" role="status" aria-atomic="true">{announcement}</p>
      <section id="gp-panel-schedule" className="gp-section" hidden={mobile && section !== 'schedule'}
        role={mobile ? 'tabpanel' : undefined} tabIndex={mobile ? 0 : undefined}
        aria-labelledby={mobile ? 'gp-tab-schedule' : 'gp-schedule-title'}>
        <div className="gp-section-heading">
          <h2 id="gp-schedule-title">{t('detailSchedule')}</h2>
          <div className="gp-zone">
            <span>{t('timeZone')} <strong>{timeZone}</strong></span>
            <Link className="gp-link" to="/settings">{t('settings')}</Link>
          </div>
        </div>
        {progress && <p className="gp-note" aria-hidden="true">{progress}</p>}
        {empty && <p className="gp-note" aria-hidden="true">{empty}</p>}
        {issue && (
          <div className="gp-notice">
            <p aria-hidden="true">{issue}</p>
            {quota && <p aria-hidden="true">{quota}</p>}
            <button type="button" disabled={pending || quotaWaiting}
              onClick={() => retry(() => heading.current?.focus({ preventScroll: true }))}>{t('detailRetry')}</button>
          </div>
        )}
        {noSchedule && <p className="gp-note" aria-hidden="true">{noSchedule}</p>}
        {schedule.length > 0 && (
          <div className="gp-agenda">
            {schedule.map(({ day, label, rows }) => (
              <div key={day}>
                <h3 className="gp-day"><time dateTime={day}>{label}</time></h3>
                <ul className="gp-sessions" role="list">
                  {rows.map(({ kind, dateTime, time }) => (
                    <li key={kind}>
                      <span>{t(sessionLabels[kind])}</span>
                      {time ? <time className="gp-time" dateTime={dateTime}>{time}</time> : (
                        <span className="gp-unconfirmed">
                          {t('detailTimePending')}
                          <small>{t('detailPublishedDate')} <time dateTime={dateTime}>{label}</time></small>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
      {section !== 'schedule' && mobile && !race && (
        issue ? (
          <div className="gp-notice">
            <p>{issue}</p>
            {quota && <p>{quota}</p>}
            <button type="button" disabled={pending || quotaWaiting}
              onClick={() => retry(() => heading.current?.focus({ preventScroll: true }))}>{t('detailRetry')}</button>
          </div>
        ) : (progress || empty) && <p className="gp-note" aria-hidden="true">{progress || empty}</p>
      )}
      <RaceResults key={race?.id} race={race} locale={locale} t={t} source={resultsSource} section={section} mobile={mobile} />
    </section>
  )
}
