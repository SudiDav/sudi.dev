'use client'

import { useEffect, useState } from 'react'
import type { SiteLocale } from '@/lib/locale'

type Props = {
  minutes: number
  locale: SiteLocale
  /** The element whose lines are being read. */
  textId: string
}

const READING_LINE = 0.6
const FINISHED = 0.99

function shareRead(text: HTMLElement): number {
  const { top, height } = text.getBoundingClientRect()
  return Math.min(1, Math.max(0, (innerHeight * READING_LINE - top) / height))
}

function timeLeft(share: number, minutes: number, locale: SiteLocale): string {
  if (share > FINISHED) return locale === 'fr' ? 'Terminé' : 'Finished'
  const left = Math.max(1, Math.ceil(minutes * (1 - share)))
  return locale === 'fr' ? `encore ${left} min` : `${left} min left`
}

export function ReadingProgress({ minutes, locale, textId }: Props) {
  const [share, setShare] = useState(0)

  useEffect(() => {
    const text = document.getElementById(textId)
    if (!text) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setShare(shareRead(text)))
    }
    measure()
    addEventListener('scroll', measure, { passive: true })
    addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', measure)
      removeEventListener('resize', measure)
    }
  }, [textId])

  return (
    <div className="reading-progress" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="40" height="40">
        <g style={{ rotate: `${share * 360}deg` }}>
          <circle cx="20" cy="20" r="18" className="reading-progress-yang" />
          <path className="reading-progress-yin" d="M20 2a18 18 0 0 0 0 36 9 9 0 0 0 0-18 9 9 0 0 1 0-18Z" />
          <circle cx="20" cy="11" r="2.6" className="reading-progress-yin" />
          <circle cx="20" cy="29" r="2.6" className="reading-progress-yang" />
        </g>
        <circle cx="20" cy="20" r="18" className="reading-progress-ring" />
      </svg>
      <span>{timeLeft(share, minutes, locale)}</span>
    </div>
  )
}
