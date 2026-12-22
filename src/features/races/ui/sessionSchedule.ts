import type { ScheduledSession, SessionKind } from '../../../shared/domain/f1'
import type { Locale, MessageKey } from '../../../shared/i18n/catalog'

export const sessionLabels = {
  practice1: 'sessionPractice1',
  practice2: 'sessionPractice2',
  practice3: 'sessionPractice3',
  qualifying: 'sessionQualifying',
  sprintQualifying: 'sessionSprintQualifying',
  sprint: 'sessionSprint',
  race: 'sessionRace',
} satisfies Record<SessionKind, MessageKey>

const kinds = Object.keys(sessionLabels)

interface ScheduleRow {
  kind: SessionKind
  dateTime: string
  time: string | null
  order: number
}

export function sessionSchedule(sessions: readonly ScheduledSession[], locale: Locale, timeZone: string) {
  const dayKey = new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  })
  const dayLabel = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long',
  })
  const timeLabel = new Intl.DateTimeFormat(locale, {
    timeZone, hour: '2-digit', minute: '2-digit', timeZoneName: 'shortOffset',
  })
  const groups = new Map<string, ScheduleRow[]>()

  for (const { kind, date, startsAt } of sessions) {
    const instant = startsAt === null ? null : new Date(startsAt)
    let day = date
    if (instant) {
      const parts = dayKey.formatToParts(instant)
      const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value
      day = `${part('year')}-${part('month')}-${part('day')}`
    }
    const rows = groups.get(day) ?? []
    rows.push({
      kind,
      dateTime: startsAt ?? date,
      time: instant ? timeLabel.format(instant) : null,
      order: instant?.getTime() ?? Number.POSITIVE_INFINITY,
    })
    groups.set(day, rows)
  }

  return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([day, rows]) => ({
    day,
    label: dayLabel.format(new Date(`${day}T00:00:00Z`)),
    rows: rows.sort((a, b) => (a.order - b.order) || kinds.indexOf(a.kind) - kinds.indexOf(b.kind)),
  }))
}
