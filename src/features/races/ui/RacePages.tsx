import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { GrandPrix, RaceStatus } from '../../../shared/domain/f1'
import type { Locale, MessageKey } from '../../../shared/i18n/catalog'
import type { CalendarSource } from '../application/loadCalendar'
import { featuredGrandPrix } from '../domain/calendar'
import { useRaceCalendar } from './useRaceCalendar'
import './calendar.css'

interface RacePageProps {
  t: (key: MessageKey) => string
}

interface CalendarResultsProps extends RacePageProps {
  locale: Locale
  timeZone: string
  season: number
  source: CalendarSource
  raceHref: (race: GrandPrix) => string
  calendarKey: string
  onRaceOpen: (event: MouseEvent<HTMLAnchorElement>, anchor: string, fallback: string, detail: string) => void
  restore?: CalendarReturn
}

export interface CalendarReturn {
  anchor: string
  fallback: string
  top: number
}

interface CalendarPageProps extends CalendarResultsProps {
  seasons: number[]
  selectSeason: (season: number) => void
}

const statusLabels: Record<RaceStatus, MessageKey> = {
  scheduled: 'raceScheduled',
  inProgress: 'raceInProgress',
  finished: 'raceFinished',
  postponed: 'racePostponed',
  cancelled: 'raceCancelled',
  unknown: 'raceUnconfirmed',
}

function CalendarNotice({ text, label, disabled, retry }: {
  text: string
  label: string
  disabled: boolean
  retry: () => void
}) {
  return (
    <div className="calendar-notice">
      <p aria-hidden="true">{text}</p>
      <button type="button" disabled={disabled} onClick={retry}>{label}</button>
    </div>
  )
}

function RaceCard({ race, featured, props, date, time }: {
  race: GrandPrix
  featured?: boolean
  props: Pick<CalendarResultsProps, 't' | 'raceHref' | 'calendarKey' | 'onRaceOpen'>
  date: Intl.DateTimeFormat
  time: Intl.DateTimeFormat
}) {
  const { t, raceHref, calendarKey, onRaceOpen } = props
  const fallback = `race-link-${race.id}`
  const anchor = featured ? `${fallback}-featured` : fallback
  const detail = raceHref(race)
  const start = race.sessions.find(({ kind }) => kind === 'race')?.startsAt
  return (
    <div className={featured ? 'race-row race-featured-card' : 'race-row'}>
      <div className="race-identity">
        <Link className="race-link" id={anchor} to={detail} state={{ calendarKey }}
          onClick={(event) => onRaceOpen(event, anchor, fallback, detail)}>{race.name}</Link>
        <span className="race-circuit">{race.circuit.name}</span>
      </div>
      <div className="race-date">
        {featured && start ? <time dateTime={start}>{time.format(new Date(start))}</time>
          : <time dateTime={race.date}>{date.format(new Date(`${race.date}T00:00:00Z`))}</time>}
      </div>
      <span className="race-round">{t('detailRound')} {race.round}</span>
      <span className="race-status" data-status={race.status}>{t(statusLabels[race.status])}</span>
    </div>
  )
}

function CalendarResults({ t, locale, season, source, timeZone, restore, focusSeason, selector, ...navigation }: CalendarResultsProps & {
  focusSeason: () => void
  selector: ReactNode
}) {
  const { calendar, completion, pending, quotaWaiting, races, retry, now } = useRaceCalendar(season, source)
  const featured = featuredGrandPrix(races, now)
  const restored = useRef(false)
  const progress = pending && t(pending === 'calendar' ? 'calendarLoading' : 'calendarCheckingStates')
  const empty = calendar?.kind === 'empty' && t('calendarEmpty')
  const calendarIssue = calendar?.kind === 'error' || calendar?.kind === 'partial'
    ? t(calendar.kind === 'partial' ? 'calendarPartial' : 'calendarError') : null
  const evidenceIssue = races.length > 0 && (completion?.kind === 'error' || completion?.kind === 'partial')
    && t('calendarStatesPartial')
  const quota = quotaWaiting && (calendarIssue || evidenceIssue) && t('calendarQuota')
  const announcement = [progress, empty, calendarIssue, evidenceIssue, quota].filter(Boolean).join(' ')
    || (races.length ? `${t('calendarLoaded')} ${season}.` : '')
  const date = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short' })
  const time = new Intl.DateTimeFormat(locale, {
    timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'shortOffset',
  })

  useEffect(() => {
    if (!restore || restored.current || pending || !calendar) return
    const frame = window.requestAnimationFrame(() => {
      const original = document.getElementById(restore.anchor)
      const target = original ?? document.getElementById(restore.fallback)
      if (original) window.scrollTo({ top: restore.top, behavior: 'instant' })
      else target?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      if (target) target.focus({ preventScroll: true })
      else focusSeason()
      restored.current = true
    })
    return () => window.cancelAnimationFrame(frame)
  }, [calendar, focusSeason, pending, restore])

  function retryWithFocus(resource: 'calendar' | 'completion') {
    focusSeason()
    retry(resource)
  }

  return (
    <>
      {featured && (
        <section className="race-featured" aria-labelledby="race-featured-title">
          <h2 id="race-featured-title">{t(featured.status === 'inProgress' ? 'raceInProgress' : 'calendarNextRace')}</h2>
          <RaceCard race={featured} featured props={{ t, ...navigation }} date={date} time={time} />
        </section>
      )}
      <div className="calendar-heading">
        <h2>{t('calendarTitle')}</h2>
        {selector}
      </div>
      <p className="sr-only" role="status" aria-atomic="true">{announcement}</p>
      {progress && <p className="calendar-progress" aria-hidden="true">{progress}</p>}
      {empty && <p className="empty-state" aria-hidden="true">{empty}</p>}
      {calendarIssue && (
        <CalendarNotice text={calendarIssue} label={t('calendarRetry')}
          retry={() => retryWithFocus('calendar')} disabled={!!pending || quotaWaiting} />
      )}
      {evidenceIssue && (
        <CalendarNotice text={evidenceIssue} label={t('calendarRetryStates')}
          retry={() => retryWithFocus('completion')} disabled={!!pending || quotaWaiting} />
      )}
      {quota && <p className="calendar-progress" aria-hidden="true">{quota}</p>}
      {races.length > 0 && (
        <ul className="race-list" aria-label={t('calendarList')} role="list">
          {races.map((race) => (
            <li key={race.id}>
              <RaceCard race={race} props={{ t, ...navigation }} date={date} time={time} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function RacesPage({ seasons, selectSeason, ...results }: CalendarPageProps) {
  const { t, season } = results
  const seasonInput = useRef<HTMLSelectElement>(null)
  return (
    <section className="section-page calendar-page" aria-labelledby="races-title">
      <h1 id="races-title">{t('races')}</h1>
      <CalendarResults key={`${season}-${results.calendarKey}`} {...results}
        focusSeason={() => seasonInput.current?.focus({ preventScroll: true })} selector={(
        <div className="calendar-season">
          <label className="field-title" htmlFor="calendar-season">{t('calendarSeason')}</label>
          <select ref={seasonInput} id="calendar-season" value={season}
            onChange={(event) => selectSeason(Number(event.target.value))}>
            {seasons.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
      )} />
    </section>
  )
}

