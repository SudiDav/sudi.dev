type CallInvitationInput = {
  uid: string
  issuedAt: string
  startsAt: string
  organizer: string
  attendee: string
  sentBy: string
  summary: string
  description: string
}

const encoder = new TextEncoder()

function utcDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) {
    throw new RangeError('Expected an ISO UTC date-time')
  }

  const timestamp = Date.parse(value)
  const normalized = Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : ''
  if (!normalized || normalized.slice(0, 19) !== value.slice(0, 19)) {
    throw new RangeError('Expected a valid ISO UTC date-time')
  }
  return new Date(timestamp)
}

function formatUtc(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function escapeText(value: string) {
  return value
    .replace(/\r\n|\r|\n/g, '\n')
    .replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n')
}

function mailto(address: string) {
  return `mailto:${encodeURIComponent(address).replace(/%40/gi, '@').replace(/%2B/gi, '+')}`
}

function foldLine(line: string) {
  const folded: string[] = []
  let current = ''
  let octets = 0

  for (const character of line) {
    const characterOctets = encoder.encode(character).length
    if (octets + characterOctets > 75) {
      folded.push(current)
      current = ' '
      octets = 1
    }
    current += character
    octets += characterOctets
  }

  folded.push(current)
  return folded.join('\r\n')
}

export function callInvitation({
  uid,
  issuedAt,
  startsAt,
  organizer,
  attendee,
  sentBy,
  summary,
  description,
}: CallInvitationInput): string {
  const issued = utcDate(issuedAt)
  const starts = utcDate(startsAt)
  const ends = new Date(starts.getTime() + 30 * 60 * 1000)
  const organizerUri = mailto(organizer)
  const sentByParameter = sentBy === organizer
    ? ''
    : `;SENT-BY="${mailto(sentBy)}"`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//sudi.dev//Call Invitation//EN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${escapeText(uid)}`,
    `DTSTAMP:${formatUtc(issued)}`,
    `DTSTART:${formatUtc(starts)}`,
    `DTEND:${formatUtc(ends)}`,
    'SEQUENCE:0',
    `ORGANIZER${sentByParameter}:${organizerUri}`,
    `ATTENDEE;RSVP=TRUE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION:${mailto(attendee)}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  return `${lines.map(foldLine).join('\r\n')}\r\n`
}
