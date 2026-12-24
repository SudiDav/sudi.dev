'use client'

import { useSyncExternalStore } from 'react'
import type { SiteLocale } from '@/lib/locale'

/** How often the clock checks the time, in milliseconds. */
const CLOCK_INTERVAL = 20_000

function subscribeToClock(onChange: () => void) {
  const timer = setInterval(onChange, CLOCK_INTERVAL)
  return () => clearInterval(timer)
}

function timeInLubumbashi(locale: SiteLocale): string {
  return new Date().toLocaleTimeString(locale, {
    timeZone: 'Africa/Lubumbashi',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

export function LubumbashiClock({ locale }: { locale: SiteLocale }) {
  const time = useSyncExternalStore(subscribeToClock, () => timeInLubumbashi(locale), () => '')
  return time && <time className="journey-clock">, {time}</time>
}
