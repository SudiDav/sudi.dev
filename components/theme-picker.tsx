'use client'

import { useSyncExternalStore } from 'react'
import { Sun, Moon, SunMoon, Monitor } from 'lucide-react'
import { applyPreference, readPreference, subscribeToTheme, type ThemePreference } from '@/lib/theme'

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'balance', label: 'Balance', Icon: SunMoon },
  { value: 'system', label: 'System', Icon: Monitor },
]

const serverPreference = (): ThemePreference => 'system'

export function ThemePicker() {
  const preference = useSyncExternalStore(subscribeToTheme, readPreference, serverPreference)

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="flex w-fit flex-wrap items-center rounded-[21px] border border-admin-border bg-admin-subtle p-1"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const selected = preference === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => applyPreference(value)}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected
                ? 'bg-admin-card text-admin-text shadow-[0_1px_2px_#0000000f]'
                : 'text-admin-text-secondary hover:text-admin-text'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        )
      })}
    </div>
  )
}
