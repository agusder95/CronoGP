import { expect, test } from 'vitest'
import type { ScheduledSession, SessionKind } from '../../../shared/domain/f1'
import { sessionSchedule } from './sessionSchedule'

function session(kind: SessionKind, startsAt: string): ScheduledSession {
  return { kind, date: startsAt.slice(0, 10), startsAt }
}

test('moves an instant across midnight in Tokyo and keeps the original datetime', () => {
  const instant = '2026-07-03T16:30:00Z'
  const [group] = sessionSchedule([session('practice1', instant)], 'es', 'Asia/Tokyo')

  expect(group.day).toBe('2026-07-04')
  expect(group.label).toContain('sábado')
  expect(group.rows[0]).toMatchObject({ dateTime: instant, time: '01:30 GMT+9' })
})

test('keeps a published day in opposite zones and sorts dated slots after instants', () => {
  const sessions: ScheduledSession[] = [
    { kind: 'race', date: '2026-07-04', startsAt: null },
    session('sprint', '2026-07-04T11:00:00Z'),
    session('sprintQualifying', '2026-07-04T10:30:00Z'),
  ]
  for (const zone of ['Pacific/Honolulu', 'Pacific/Auckland']) {
    const [group] = sessionSchedule(sessions, 'en', zone)
    expect(group.day).toBe('2026-07-04')
    expect(group.rows.map(({ kind }) => kind)).toEqual(['sprintQualifying', 'sprint', 'race'])
    expect(group.rows[2]).toMatchObject({ time: null, dateTime: '2026-07-04' })
  }
})

test('handles the spring gap and orders repeated fall times by their instant', () => {
  const groups = sessionSchedule([
    session('qualifying', '2026-11-01T06:30:00Z'),
    session('practice2', '2026-03-08T07:00:00Z'),
    session('sprintQualifying', '2026-11-01T05:30:00Z'),
    session('practice1', '2026-03-08T06:59:00Z'),
  ], 'es', 'America/New_York')

  expect(groups.map(({ day }) => day)).toEqual(['2026-03-08', '2026-11-01'])
  expect(groups[0].rows.map(({ time }) => time)).toEqual(['01:59 GMT-5', '03:00 GMT-4'])
  expect(groups[1].rows.map(({ time }) => time)).toEqual(['01:30 GMT-4', '01:30 GMT-5'])
})
