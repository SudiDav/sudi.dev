'use client'

import { Maximize2 } from 'lucide-react'
import type { SiteLocale } from '@/lib/locale'
import { LocationTiles } from './location-tiles'

export function MapPreview({ location, onExpand, locale = 'en' }: { location: string; onExpand: () => void; locale?: SiteLocale }) {
  return (
    <span className="flex w-[260px] flex-col gap-2 rounded-2xl border border-border bg-bg-card p-2 shadow-[0_12px_40px_#00000050]">
      <LocationTiles location={location} locale={locale} preview />
      <button
        type="button"
        onClick={onExpand}
        className="inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-1 text-[11px] text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary"
      >
        <Maximize2 size={11} />
        {locale === 'fr' ? `Explorer ${location}` : `Explore ${location}`}
      </button>
    </span>
  )
}
