import { callRequestBody } from '@/lib/call-request'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const notify = vi.hoisted(() => vi.fn())
vi.mock('@/lib/email', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/email')>(),
  notifyCallRequest: notify,
}))

const url = 'https://sudi.dev/api/call-requests'
const sample = {
  email: 'reader+calls@example.org',
  issuedAt: '2027-01-12T00:59:45.123Z',
  startsAt: '2027-01-13T23:30:00.000Z',
  timeZone: 'America/New_York',
  locale: 'en',
  note: 'Could we talk about a project?',
}

async function submit(body: unknown, headers = {}) {
  const { POST } = await import('./route')
  return POST(new Request(url, {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: { origin: 'https://sudi.dev', 'content-type': 'application/json', ...headers },
  }))
}

describe('call requests', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-12T01:00:00Z'))
    vi.resetModules()
    notify.mockReset().mockResolvedValue({ sent: true })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('reports only whether delivery is configured without sending or caching a message', async () => {
    const { GET } = await import('./route')
    vi.stubEnv('RESEND_API_KEY', '')
    vi.stubEnv('CONTACT_EMAIL', 'owner@example.test')
    vi.stubEnv('ADMIN_EMAIL', undefined)
    expect(await GET().json()).toEqual({ available: false })
    vi.stubEnv('RESEND_API_KEY', 're_local_fixture')
    const ready = GET()
    expect(ready.headers.get('cache-control')).toBe('no-store')
    expect(await ready.json()).toEqual({ available: true })
    vi.stubEnv('CONTACT_EMAIL', undefined)
    expect(await GET().json()).toEqual({ available: false })
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.test')
    expect(await GET().json()).toEqual({ available: true })
    expect(notify).not.toHaveBeenCalled()
  })

  it.each(['en', 'fr'])('sends the %s request to the owner with visitor and host times', async locale => {
    const response = await submit({ ...sample, locale, to: 'not-the-owner@example.com' })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(notify).toHaveBeenCalledTimes(1)
    expect(notify).toHaveBeenCalledWith({ ...sample, locale })
    const body = callRequestBody(notify.mock.calls[0][0])
    expect(body).toContain(sample.email)
    expect(body).toContain(sample.note)
    expect(body).toContain(sample.timeZone)
    expect(body).toContain(locale === 'fr' ? '13 janvier 2027' : '13 January 2027')
    expect(body).toContain('18:30')
    expect(body).toContain(locale === 'fr' ? '14 janvier 2027' : '14 January 2027')
    expect(body).toContain('01:30')
    expect(body).toContain('Lubumbashi')
    expect(body).not.toContain('not-the-owner')
  })

  it.each([
    { email: 'broken' }, { email: 'a@example.org,b@example.org' },
    { email: 'a@example.org\r\nBcc: other@example.org' }, { email: null },
    { email: 'a'.repeat(255) + '@example.org' }, { locale: 'de' },
    { issuedAt: 'not a timestamp' }, { issuedAt: '2027-01-14T00:00:00.000Z' },
    { issuedAt: null }, { issuedAt: '2026-02-31T10:00:00.000Z' },
    { startsAt: '2027-01-12T01:00:00.000Z' }, { startsAt: '2027-02-31T01:00:00.000Z' },
    { startsAt: '2027-01-13T23:30' }, { timeZone: 'Mars/Noon' },
    { note: 'x'.repeat(501) }, { note: [] },
  ])('rejects invalid fields before sending %#', async fields => {
    expect((await submit({ ...sample, ...fields })).status).toBe(400)
    expect(notify).not.toHaveBeenCalled()
  })

  it('rejects cross-origin, oversized and malformed requests', async () => {
    expect((await submit(sample, { origin: 'https://elsewhere.example' })).status).toBe(403)
    expect((await submit(sample, { 'content-type': 'text/plain' })).status).toBe(415)
    expect((await submit({ extra: 'x'.repeat(5000) })).status).toBe(413)
    expect((await submit('{')).status).toBe(400)
    expect((await submit(null)).status).toBe(400)
    expect(notify).not.toHaveBeenCalled()
  })

  it('hides provider details, allows a retry and accepts a request without notes', async () => {
    notify.mockResolvedValueOnce({ sent: false, reason: 'private provider error' })
    const failed = await submit(sample)
    expect(failed.status).toBe(503)
    expect(await failed.text()).not.toContain('private provider error')
    expect((await submit({ ...sample, note: '' })).status).toBe(200)
    expect(notify).toHaveBeenCalledTimes(2)
  })

  it('admits only one simultaneous request per normalized address', async () => {
    const responses = await Promise.all([
      submit(sample), submit({ ...sample, email: sample.email.toUpperCase() }),
    ])
    expect(responses.map(r => r.status).sort()).toEqual([200, 429])
    expect(notify).toHaveBeenCalledTimes(1)
  })
})
