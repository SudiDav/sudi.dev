import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { localDateKey } from '@/lib/call-request'
import type { SiteLocale } from '@/lib/locale'

export function CallCalendar({ today, locale }: { today: Date; locale: SiteLocale }) {
  const [offset, setOffset] = useState(0)
  const french = locale === 'fr'
  const language = french ? 'fr-FR' : 'en-GB'
  const year = today.getFullYear()
  const month = today.getMonth() + offset
  const first = new Date(year, month, 1)
  const count = new Date(year, month + 1, 0).getDate()
  const mondayOffset = (first.getDay() + 6) % 7
  const monthLabel = first.toLocaleDateString(language, { month: 'long', year: 'numeric' })
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' })
  const fullDate = new Intl.DateTimeFormat(language, { dateStyle: 'full' })
  const todayKey = localDateKey(today)

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{french ? 'Date souhaitée' : 'Preferred date'}</legend>
      <div className="mb-2 flex items-center justify-between">
        <p aria-live="polite" className="font-display text-lg font-semibold capitalize">{monthLabel}</p>
        <div className="flex gap-1">
          <button
            type="button" className="call-icon" disabled={offset === 0}
            aria-label={french ? 'Mois précédent' : 'Previous month'}
            onClick={() => setOffset(offset - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button" className="call-icon"
            aria-label={french ? 'Mois suivant' : 'Next month'}
            onClick={() => setOffset(offset + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} aria-hidden="true" className="pb-1 text-xs text-text-secondary">
            {weekday.format(new Date(year, month, 1 - mondayOffset + i))}
          </span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(year, month, i + 1)
          const value = localDateKey(date)
          return (
            <label key={value} style={i === 0 ? { gridColumnStart: mondayOffset + 1 } : undefined}>
              <input
                className="sr-only" type="radio" name="date" required
                value={value} disabled={value < todayKey}
                aria-label={fullDate.format(date)}
                aria-current={value === todayKey ? 'date' : undefined}
              />
              <span className="call-day">{i + 1}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
