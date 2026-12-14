'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { Sun, Moon } from 'lucide-react'
import { applyPreference, LIGHT_CLASS } from '@/lib/theme'
import type { SiteLocale } from '@/lib/locale'

/**
 * The theme lives on `<html>`, applied by the inline bootstrap script in the
 * root layout before first paint. The DOM is therefore the source of truth, not
 * React — so this subscribes to it rather than mirroring it into state.
 *
 * `useSyncExternalStore` is the right primitive: it renders the server snapshot
 * during hydration, then re-reads the real DOM and re-renders if they differ.
 * Syncing with an effect instead both trips React's set-state-in-effect rule
 * and risks a hydration mismatch, since the script has already applied the
 * user's stored preference by the time React runs.
 */
const subscribe = (onStoreChange: () => void) => {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const getSnapshot = () => document.documentElement.classList.contains(LIGHT_CLASS)
const getServerSnapshot = () => false

const actions = {
  en: { dark: 'Switch to dark mode', light: 'Switch to light mode' },
  fr: { dark: 'Activer le mode sombre', light: 'Activer le mode clair' },
}

export function ThemeToggle({ locale = 'en' }: { locale?: SiteLocale } = {}) {
  const isLight = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const Icon = isLight ? Moon : Sun
  const label = actions[locale][isLight ? 'dark' : 'light']

  const toggle = useCallback(() => {
    applyPreference(document.documentElement.classList.contains(LIGHT_CLASS) ? 'dark' : 'light')
  }, [])

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-full border border-border bg-bg-card text-text-secondary hover:border-border-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-colors"
    >
      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
    </button>
  )
}
