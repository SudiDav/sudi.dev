'use client'

import { useEffect, useState } from 'react'
import type { SiteLocale } from '@/lib/locale'

const LABELS = {
  en: { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' },
  fr: { idle: 'Copier', copied: 'Copié', failed: 'Échec de la copie' },
}

const RESET_AFTER_MS = 1600

export function CopyCode({ source, locale }: { source: string; locale: SiteLocale }) {
  const [state, setState] = useState<keyof (typeof LABELS)['en']>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), RESET_AFTER_MS)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <button type="button" onClick={copy}>
      <span aria-live="polite">{LABELS[locale][state]}</span>
    </button>
  )
}
