'use client'

import { useEffect, useRef } from 'react'
import { ExternalLink, MapPin, X } from 'lucide-react'
import { MAP_URL } from '@/lib/map'
import { LocationTiles } from './location-tiles'
import type { SiteLocale } from '@/lib/locale'

export function LocationMap({ location, onClose, locale = 'en' }: { location: string; onClose: () => void; locale?: SiteLocale }) {
  const fr = locale === 'fr'
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => closeRef.current?.focus(), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000cc] p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={fr ? `Carte de ${location}` : `Map showing ${location}`}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[640px] flex-col gap-3 rounded-3xl border border-border bg-bg-card p-4 shadow-[0_24px_64px_#00000060]"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-text-primary">
            <MapPin size={15} className="text-accent" />
            {location}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={fr ? 'Fermer la carte' : 'Close map'}
            className="rounded-full p-1.5 text-text-tertiary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X size={16} />
          </button>
        </div>

        <LocationTiles location={location} locale={locale} />
        <a
          href={MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-text-primary hover:underline"
        >
          {fr ? 'Ouvrir dans OpenStreetMap' : 'Open in OpenStreetMap'}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
