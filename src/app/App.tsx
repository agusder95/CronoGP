import { useEffect, useRef, type MouseEvent } from 'react'
import { generatePath, Link, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router'
import { ChampionshipPage, type ChampionshipSource } from '../features/championship'
import {
  calendarSeasons, currentCalendarSeason, RaceDetailPage, RacesPage, resolveCalendarSeason,
  type CalendarReturn, type CalendarSource, type DetailSection, type RaceDetailSource, type RaceResultsSource,
} from '../features/races'
import {
  browserPreferences, PreferencesProvider, SettingsPage, usePreferences, type PreferencesServices,
} from '../features/settings'
import { getCalendar, getGrandPrix } from '../shared/api/jolpica/calendar'
import { getRaceCompletion } from '../shared/api/jolpica/raceCompletion'
import { getSessionResults } from '../shared/api/jolpica/results'
import { getChampionship } from '../shared/api/jolpica/standings'
import { AppShell } from './AppShell'
import { championshipSearch, resolveChampionshipSearch } from './championshipSearch'
import { raceDetailPath, validRaceParams } from './routes'

function NotFoundPage() {
  const { t } = usePreferences()
  return (
    <section className="section-page" aria-labelledby="not-found-title">
      <h1 id="not-found-title">{t('notFound')}</h1>
      <div className="empty-state">
        <p>{t('notFoundDescription')}</p>
        <Link className="return-link" to="/races">{t('backToRaces')}</Link>
      </div>
    </section>
  )
}

type CalendarHistory = Map<string, CalendarReturn & { href: string; detail: string }>

function plainLink(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

function DetailRoute({ source, resultsSource, calendarHistory }: {
  source: RaceDetailSource; resultsSource: RaceResultsSource; calendarHistory: CalendarHistory
}) {
  const { t, effective } = usePreferences()
  const { season, round } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const values = search.getAll('section')
  const [value] = values
  const valid = values.length === 1 && (value === 'timing' || value === 'points' || value === 'schedule')
  const section = valid ? value : 'schedule'
  const replaceInvalid = values.length > 0 && !valid
  const originKey: unknown = location.state?.calendarKey
  const origin = typeof originKey === 'string' ? calendarHistory.get(originKey) : undefined
  const returnEntry = origin?.detail === location.pathname ? origin : undefined

  useEffect(() => {
    if (!replaceInvalid) return
    const corrected = new URLSearchParams(search)
    corrected.delete('section')
    setSearch(corrected, { replace: true, state: location.state })
  }, [location.state, replaceInvalid, search, setSearch])

  function selectSection(next: DetailSection) {
    if (next === section) return
    const params = new URLSearchParams(search)
    if (next === 'schedule') params.delete('section')
    else params.set('section', next)
    setSearch(params, { replace: true, state: location.state })
  }

  if (!validRaceParams(season, round)) return <NotFoundPage />
  return (
    <RaceDetailPage key={`${season}-${round}`} season={Number(season)} round={Number(round)}
      t={t} locale={effective.locale} timeZone={effective.timeZone} source={source} resultsSource={resultsSource}
      section={section} selectSection={selectSection} backHref={returnEntry?.href ?? `/races?season=${season}`}
      onBack={returnEntry ? (event) => {
        if (!plainLink(event)) return
        event.preventDefault()
        void navigate(-1)
      } : undefined} />
  )
}

const jolpicaDetail: RaceDetailSource = (season, round, signal) => getGrandPrix(season, round, { signal })
const jolpicaResults: RaceResultsSource = (season, round, kind, signal) => getSessionResults(season, round, kind, { signal })

const jolpicaCalendar: CalendarSource = {
  readCalendar: (season, signal) => getCalendar(season, { signal }),
  readCompletion: (season, signal) => getRaceCompletion(season, { signal }),
}

function CalendarRoute({ source, calendarHistory }: { source: CalendarSource; calendarHistory: CalendarHistory }) {
  const { t, effective } = usePreferences()
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigation = useNavigationType()
  const current = currentCalendarSeason(new Date())
  const selection = resolveCalendarSeason(searchParams.getAll('season'), current)

  useEffect(() => {
    if (!selection.replaceInvalid) return
    const corrected = new URLSearchParams(searchParams)
    corrected.delete('season')
    setSearchParams(corrected, { replace: true })
  }, [searchParams, selection.replaceInvalid, setSearchParams])

  function selectSeason(season: number) {
    const next = new URLSearchParams(searchParams)
    next.set('season', String(season))
    setSearchParams(next)
  }

  function onRaceOpen(event: MouseEvent<HTMLAnchorElement>, anchor: string, fallback: string, detail: string) {
    if (!plainLink(event)) return
    calendarHistory.delete(location.key)
    calendarHistory.set(location.key, {
      anchor, fallback, detail, top: window.scrollY, href: location.pathname + location.search,
    })
    if (calendarHistory.size > 25) {
      const oldest = calendarHistory.keys().next().value
      if (oldest !== undefined) calendarHistory.delete(oldest)
    }
  }

  return (
    <RacesPage season={selection.season} seasons={calendarSeasons(current)}
      locale={effective.locale} timeZone={effective.timeZone} t={t} source={source} selectSeason={selectSeason}
      calendarKey={location.key} onRaceOpen={onRaceOpen}
      restore={navigation === 'POP' ? calendarHistory.get(location.key) : undefined}
      raceHref={(race) => generatePath(raceDetailPath, { season: String(race.season), round: String(race.round) })} />
  )
}

const jolpicaChampionship: ChampionshipSource = (season, kind, signal) => getChampionship(season, kind, { signal })

function ChampionshipRoute({ source }: { source: ChampionshipSource }) {
  const { t, effective } = usePreferences()
  const [searchParams, setSearchParams] = useSearchParams()
  const current = currentCalendarSeason(new Date())
  const { season, kind, corrected } = resolveChampionshipSearch(searchParams, current)
  const replacement = corrected?.toString()

  useEffect(() => {
    if (replacement !== undefined) setSearchParams(replacement, { replace: true })
  }, [replacement, setSearchParams])

  const clean = corrected ?? searchParams
  return (
    <ChampionshipPage season={season} kind={kind} seasons={calendarSeasons(current)} t={t}
      locale={effective.locale} source={source}
      selectSeason={(next) => setSearchParams(championshipSearch(clean, next, kind))}
      categoryHref={(next) => `/championship?${championshipSearch(clean, season, next)}`} />
  )
}

function AppRoutes({ calendarSource, raceDetailSource, raceResultsSource, championshipSource }: {
  calendarSource: CalendarSource
  raceDetailSource: RaceDetailSource
  raceResultsSource: RaceResultsSource
  championshipSource: ChampionshipSource
}) {
  const calendarHistory = useRef<CalendarHistory>(new Map())
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/races" replace />} />
        <Route path="/races" element={<CalendarRoute source={calendarSource} calendarHistory={calendarHistory.current} />} />
        <Route path={raceDetailPath} element={<DetailRoute source={raceDetailSource}
          resultsSource={raceResultsSource} calendarHistory={calendarHistory.current} />} />
        <Route path="/championship" element={<ChampionshipRoute source={championshipSource} />} />
        <Route path="/settings" element={<SettingsPage version={__APP_VERSION__} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export function App({
  services = browserPreferences, calendarSource = jolpicaCalendar, raceDetailSource = jolpicaDetail,
  raceResultsSource = jolpicaResults, championshipSource = jolpicaChampionship,
}: {
  services?: PreferencesServices
  calendarSource?: CalendarSource
  raceDetailSource?: RaceDetailSource
  raceResultsSource?: RaceResultsSource
  championshipSource?: ChampionshipSource
} = {}) {
  return (
    <PreferencesProvider services={services}>
      <AppRoutes calendarSource={calendarSource} raceDetailSource={raceDetailSource}
        raceResultsSource={raceResultsSource} championshipSource={championshipSource} />
    </PreferencesProvider>
  )
}
