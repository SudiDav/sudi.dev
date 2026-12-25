import type { SiteLocale } from './locale'

const CLOCK_STYLES: Record<SiteLocale, Intl.DateTimeFormatOptions> = {
  en: { hour: 'numeric', minute: '2-digit', hourCycle: 'h12' },
  fr: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
}

export function timeInLubumbashi(locale: SiteLocale): string {
  return new Date().toLocaleTimeString(locale, { ...CLOCK_STYLES[locale], timeZone: 'Africa/Lubumbashi' })
}
