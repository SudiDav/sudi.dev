import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const sample = {
  email: 'visitor+call@example.test',
  issuedAt: '2026-12-14T13:03:27.345Z',
  startsAt: '2026-12-17T14:03:00.000Z',
  timeZone: 'Africa/Lubumbashi',
  locale: 'en',
  note: 'Projet à discuter, ensemble.\r\nATTENDEE:mailto:other@example.test',
}

async function submit(fields: Record<string, unknown>) {
  const { POST } = await import('./route')
  return POST(new Request('https://sudi.dev/api/call-requests', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(fields),
  }))
}

describe('call invitation delivery through the Resend SDK', () => {
  const transport = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-14T13:03:28Z'))
    vi.stubEnv('EMAIL_FROM', 'sudi.dev <owner@example.test>')
    vi.stubEnv('CONTACT_EMAIL', 'owner@example.test')
    vi.stubEnv('RESEND_API_KEY', 're_local_fixture')
    vi.stubGlobal('fetch', transport.mockReset().mockImplementation(async () => Response.json({ id: 'accepted' })))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it.each(['en', 'fr'])('delivers one %s email with an actionable meeting request to the owner', async locale => {
    const response = await submit({ ...sample, locale, to: 'outsider@example.test', attendee: 'other@example.test' })
    expect(response.status).toBe(200)
    expect(transport).toHaveBeenCalledTimes(1)
    const [url, options] = transport.mock.calls[0]
    expect(String(url)).toBe('https://api.resend.com/emails')
    const mail = JSON.parse(String(options?.body))
    expect(mail).toEqual({
      from: 'sudi.dev <owner@example.test>',
      to: 'owner@example.test',
      reply_to: sample.email,
      subject: locale === 'fr' ? 'Demande d’appel gratuit de 30 minutes' : 'A free 30-minute call request',
      text: expect.stringContaining(sample.note),
      attachments: [{
        content: expect.any(String),
        filename: 'invite.ics',
        content_type: 'text/calendar; method=REQUEST; charset=UTF-8',
      }],
    })
    expect(mail.text).toContain(locale === 'fr' ? '17 décembre 2026' : '17 December 2026')
    expect(mail.text).toContain('16:03')
    expect(mail.text).toContain(sample.email)
    const ics = Buffer.from(mail.attachments[0].content, 'base64').toString('utf8').replace(/\r\n /g, '')
    expect(ics).toContain('METHOD:REQUEST\r\n')
    expect(ics).toMatch(/UID:[0-9a-f]{64}@sudi\.dev\r\n/)
    expect(ics).toContain('DTSTAMP:20261214T130327Z')
    expect(ics).toContain('DTSTART:20261217T140300Z')
    expect(ics).toContain('DTEND:20261217T143300Z')
    expect(ics).toContain('ORGANIZER;SENT-BY="mailto:owner@example.test":mailto:visitor+call@example.test')
    expect(ics).toContain('ATTENDEE;RSVP=TRUE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION:mailto:owner@example.test')
    expect(ics.match(/^ATTENDEE/gm)).toHaveLength(1)
    expect(ics).toContain('Projet à discuter\\, ensemble.\\nATTENDEE:')
    expect(ics).toContain(locale === 'fr' ? 'SUMMARY:Appel avec ' : 'SUMMARY:Call with ')
  })

  it('keeps the payload and provider key unchanged when acknowledgement is lost and the request is retried', async () => {
    transport.mockRejectedValueOnce(new Error('lost acknowledgement'))
    expect((await submit(sample)).status).toBe(503)
    vi.advanceTimersByTime(65_000)
    vi.resetModules()
    expect((await submit(sample)).status).toBe(200)
    const [first, retry] = transport.mock.calls.map(([, options]) => ({
      key: new Headers(options?.headers).get('Idempotency-Key'),
      message: options?.body,
    }))
    expect(first.key).toMatch(/^call-request-[a-f0-9]{64}$/)
    expect(first).toEqual(retry)
  })

  it('deduplicates retries across workers for old forms without a client timestamp', async () => {
    const form = { ...sample, issuedAt: undefined }
    transport.mockRejectedValueOnce(new Error('lost acknowledgement'))
    expect((await submit(form)).status).toBe(503)
    vi.advanceTimersByTime(65_000)
    vi.resetModules()
    await submit(form)

    const deliveries = transport.mock.calls.map(([, options]) => {
      const key = new Headers(options?.headers).get('Idempotency-Key')
      const mail = JSON.parse(String(options?.body))
      const calendar = Buffer.from(mail.attachments[0].content, 'base64').toString().replace(/\r\n /g, '')
      const uid = calendar.match(/^UID:(.+)$/m)?.[1]
      return { key, uid }
    })
    expect(deliveries[0].key).toMatch(/^call-request-[a-f0-9]{64}$/)
    expect(deliveries[0].uid).toMatch(/^[0-9a-f]{64}@sudi\.dev$/)
    expect(deliveries[1]).toEqual(deliveries[0])
  })

  it('supports a cached form without an issue time and the admin fallback mailbox', async () => {
    vi.stubEnv('EMAIL_FROM', 'sender@example.test')
    vi.stubEnv('CONTACT_EMAIL', undefined)
    vi.stubEnv('ADMIN_EMAIL', 'Sudi <admin@example.test>')
    expect((await submit({ ...sample, issuedAt: undefined, note: undefined })).status).toBe(200)
    const mail = JSON.parse(String(transport.mock.calls[0][1]?.body))
    expect(mail.to).toBe('Sudi <admin@example.test>')
    const calendar = Buffer.from(mail.attachments[0].content, 'base64').toString().replace(/\r\n /g, '')
    expect(calendar).toContain('DTSTAMP:20261214T130328Z')
    expect(calendar).toContain('SENT-BY="mailto:sender@example.test"')
    expect(calendar).toContain('PARTSTAT=NEEDS-ACTION:mailto:admin@example.test')
  })
})
