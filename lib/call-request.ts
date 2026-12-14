import type { SiteLocale } from './locale'

export type CallRequest = {
  email: string
  issuedAt?: string
  startsAt: string
  timeZone: string
  locale: SiteLocale
  note: string
}

const mailbox = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i

export function isCallMailbox(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && mailbox.test(value)
}

export function localDateKey(date: Date) {
  const twoDigits = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
}

export function callStart(date: string, time: string, now: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return
  const start = new Date(`${date}T${time}`)
  // Daylight saving gaps and impossible dates can roll forward during parsing.
  if (!(start > now) || localDateKey(start) !== date) return
  const [hour, minute] = time.split(':').map(Number)
  if (start.getHours() !== hour || start.getMinutes() !== minute) return
  return start
}

export function formatCallTime(start: Date, locale: SiteLocale, timeZone: string) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long', timeStyle: 'short', timeZone,
  }).format(start)
}

export function callRequestBody({ email, startsAt, timeZone, locale, note }: CallRequest) {
  const start = new Date(startsAt)
  const french = locale === 'fr'
  const when = formatCallTime(start, locale, timeZone)
  const lines = [
    french ? 'Demande d’appel de 30 minutes' : '30-minute call request',
    email,
    '',
    `${when} (${timeZone})`,
  ]
  if (timeZone !== 'Africa/Lubumbashi') {
    lines.push(`Lubumbashi · ${formatCallTime(start, locale, 'Africa/Lubumbashi')}`)
  }
  if (note) lines.push('', note)
  return lines.join('\n')
}
