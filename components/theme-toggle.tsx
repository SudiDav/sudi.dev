'use client'

import { useEffect, useState, useSyncExternalStore, type MouseEvent } from 'react'
import type { SiteLocale } from '@/lib/locale'
import { isSunUpInLubumbashi, NEXT_MODE, readMode, subscribeToTheme, type ThemeMode } from '@/lib/theme'
import { revealTheme } from '@/lib/theme-reveal'
import './theme-toggle.css'

/** How long the message stays on screen, in milliseconds. */
const MESSAGE_DURATION = 4000

const LABELS: Record<SiteLocale, Record<ThemeMode, string>> = {
  en: { dark: 'Switch to night', light: 'Switch to day', balance: 'Follow the sun in Lubumbashi' },
  fr: { dark: 'Passer à la nuit', light: 'Passer au jour', balance: 'Suivre le soleil de Lubumbashi' },
}

function balanceMessage(locale: SiteLocale) {
  const time = new Date().toLocaleTimeString(locale, {
    timeZone: 'Africa/Lubumbashi',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const sunUp = isSunUpInLubumbashi()
  if (locale === 'fr') {
    return `L’équilibre. Il est ${time} à Lubumbashi et le soleil est ${sunUp ? 'levé' : 'couché'}.`
  }
  return `Balance. It’s ${time} in Lubumbashi and the sun is ${sunUp ? 'up' : 'down'}.`
}

function messageFor(mode: ThemeMode, locale: SiteLocale) {
  if (mode === 'balance') return balanceMessage(locale)
  if (locale === 'fr') return mode === 'dark' ? 'La nuit. C’est le yin.' : 'Le jour. C’est le yang.'
  return mode === 'dark' ? 'Night. This is yin.' : 'Day. This is yang.'
}

function YinYang() {
  return (
    <svg viewBox="-12 -12 24 24" width="20" height="20" aria-hidden="true">
      <circle r="10.5" fill="#f3f5f8" />
      <path fill="#0b1422" d="M0-10.5A10.5 10.5 0 0 0 0 10.5 5.25 5.25 0 0 0 0 0 5.25 5.25 0 0 1 0-10.5" />
      <circle cy="-5.25" r="1.6" fill="#0b1422" />
      <circle cy="5.25" r="1.6" fill="#f3f5f8" />
      <circle r="10.5" fill="none" stroke="#7f98c8" strokeWidth="1.2" />
    </svg>
  )
}

const serverMode = (): ThemeMode => 'dark'

export function ThemeToggle({ locale = 'en' }: { locale?: SiteLocale } = {}) {
  const mode = useSyncExternalStore(subscribeToTheme, readMode, serverMode)
  const [message, setMessage] = useState('')
  const next = NEXT_MODE[mode]
  const label = LABELS[locale][next]

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), MESSAGE_DURATION)
    return () => clearTimeout(timer)
  }, [message])

  function switchMode(event: MouseEvent<HTMLButtonElement>) {
    setMessage(messageFor(next, locale))
    revealTheme(next, event.currentTarget)
  }

  return (
    <>
      <button
        type="button"
        onClick={switchMode}
        aria-label={label}
        title={label}
        className="theme-toggle grid size-9 place-items-center rounded-full border border-border bg-bg-card hover:border-border-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-colors"
      >
        <YinYang />
      </button>
      <span role="status" className="theme-message">{message}</span>
    </>
  )
}
