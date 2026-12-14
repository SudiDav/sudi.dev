import { describe, expect, it } from 'vitest'
import { callInvitation } from './call-invitation'

const invitation = (overrides: Partial<Parameters<typeof callInvitation>[0]> = {}) => callInvitation({
  uid: 'call-opaque-uid@example.test',
  issuedAt: '2027-01-12T10:30:00.000Z',
  startsAt: '2027-01-31T23:45:00.000Z',
  organizer: 'visitor+call@example.test',
  attendee: 'owner@example.test',
  sentBy: 'agent@example.test',
  summary: 'A call, with; punctuation',
  description: 'First line\r\nSecond\\ line\twith\u0001 control',
  ...overrides,
})
const unfold = (calendar: string) => calendar.replace(/\r\n[ \t]/g, '')

describe('callInvitation', () => {
  it('renders one actionable 30-minute RFC 5545 request with UTC rollover', () => {
    const calendar = unfold(invitation())

    expect(calendar).toContain('BEGIN:VCALENDAR\r\n')
    expect(calendar).toContain('VERSION:2.0\r\n')
    expect(calendar).toContain('PRODID:-//sudi.dev//Call Invitation//EN\r\n')
    expect(calendar).toContain('METHOD:REQUEST\r\n')
    expect(calendar).toContain('BEGIN:VEVENT\r\n')
    expect(calendar).toContain('UID:call-opaque-uid@example.test\r\n')
    expect(calendar).toContain('DTSTAMP:20270112T103000Z\r\n')
    expect(calendar).toContain('DTSTART:20270131T234500Z\r\n')
    expect(calendar).toContain('DTEND:20270201T001500Z\r\n')
    expect(calendar).toContain('SEQUENCE:0\r\n')
    expect(calendar).toContain('ORGANIZER;SENT-BY="mailto:agent@example.test":mailto:visitor+call@example.test\r\n')
    expect(calendar).toContain('ATTENDEE;RSVP=TRUE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION:mailto:owner@example.test\r\n')
    expect(calendar).toContain('SUMMARY:A call\\, with\\; punctuation\r\n')
    expect(calendar).toContain('DESCRIPTION:First line\\nSecond\\\\ linewith control\r\n')
    expect(calendar).not.toContain('BEGIN:VALARM')
    expect(calendar).not.toContain('https:')
    expect(calendar).toMatch(/\r\n$/)
    expect(calendar.match(/BEGIN:VEVENT/g)).toHaveLength(1)
  })

  it('omits SENT-BY when the verified sender is the organizer', () => {
    const calendar = unfold(invitation({
      organizer: 'owner+calendar@example.test',
      sentBy: 'owner+calendar@example.test',
    }))

    expect(calendar).toContain('ORGANIZER:mailto:owner+calendar@example.test\r\n')
    expect(calendar).not.toContain('SENT-BY=')
  })

  it('encodes mailbox URI delimiters without changing ordinary plus addresses', () => {
    const calendar = unfold(invitation({
      organizer: 'user+tag@example.test',
      attendee: 'owner+calls@example.test',
      sentBy: 'sender+verified@example.test',
    }))

    expect(calendar).toContain('mailto:user+tag@example.test\r\n')
    expect(calendar).toContain('mailto:owner+calls@example.test\r\n')
    expect(calendar).toContain('SENT-BY="mailto:sender+verified@example.test"')
  })

  it('percent-encodes URI header and fragment delimiters in mailboxes', () => {
    const calendar = unfold(invitation({
      organizer: 'user?subject=x#part%&x@example.test',
      attendee: 'owner?x#y%z&other@example.test',
      sentBy: 'sender?x#y%z&other@example.test',
    }))

    expect(calendar).toContain('mailto:user%3Fsubject%3Dx%23part%25%26x@example.test')
    expect(calendar).toContain('mailto:owner%3Fx%23y%25z%26other@example.test')
    expect(calendar).toContain('SENT-BY="mailto:sender%3Fx%23y%25z%26other@example.test"')
    expect(calendar).not.toContain('?subject=')
  })

  it('escapes TEXT values and removes non-newline control characters', () => {
    const calendar = unfold(invitation({
      summary: 'Comma, semi; slash\\ and\r\nnext\rline\nlast',
      description: 'snowman ☃\u0000\u0008\u007f ok',
    }))

    expect(calendar).toContain('SUMMARY:Comma\\, semi\\; slash\\\\ and\\nnext\\nline\\nlast\r\n')
    expect(calendar).toContain('DESCRIPTION:snowman ☃ ok\r\n')
    expect(calendar).not.toMatch(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/)
  })

  it('folds long UTF-8 lines at no more than 75 octets without splitting Unicode', () => {
    const calendar = invitation({ summary: '☃'.repeat(60) })
    const lines = calendar.split('\r\n').filter(Boolean)

    expect(lines.some((line) => line.startsWith(' '))).toBe(true)
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(calendar.replace(/\r\n[ \t]/g, '')).toContain(`SUMMARY:${'☃'.repeat(60)}\r\n`)
  })
})
