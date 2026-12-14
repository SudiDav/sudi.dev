import { describe, expect, it, vi } from 'vitest'
import { callRequestBody, callStart } from './call-request'

const now = new Date(2027, 0, 12, 10, 30)

describe('30-minute call requests', () => {
  it.each([
    ['2027-01-11', '19:30'],
    ['2027-01-12', '10:30'],
    ['2027-02-29', '13:00'],
    ['2027-01-13', '25:00'],
    ['', '10:30'],
    ['2027-01-13', ''],
  ])('rejects a past or invalid local time %s %s', (date, time) => {
    expect(callStart(date, time, now)).toBeUndefined()
  })

  it('rejects a skipped half hour instead of proposing a different minute', () => {
    vi.stubEnv('TZ', 'Australia/Lord_Howe')
    try {
      expect(new Date('2027-10-03T02:15').getMinutes()).toBe(45)
      expect(callStart('2027-10-03', '02:15', now)).toBeUndefined()
      expect(callStart('2027-10-03', '02:45', now)).toEqual(new Date(2027, 9, 3, 2, 45))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    ['en', '13 January 2027', '30-minute'],
    ['fr', '13 janvier 2027', '30 minutes'],
  ] as const)('includes the requested %s date, time and time zone', (locale, date, duration) => {
    const start = callStart('2027-01-13', '15:45', now)!
    const body = callRequestBody({
      email: 'visitor@example.org', issuedAt: now.toISOString(), startsAt: start.toISOString(), locale,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, note: '',
    })
    expect(body).toContain(date)
    expect(body).toContain('15:45')
    expect(body).toContain(duration)
    expect(body).toContain(Intl.DateTimeFormat().resolvedOptions().timeZone)
  })
})
