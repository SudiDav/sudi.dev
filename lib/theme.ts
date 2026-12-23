import { CENTRE } from './map'
import { isSunUp, sunHeight, SUNRISE_HEIGHT } from './sun'

export type ThemeMode = 'light' | 'dark' | 'balance'
export type ThemePreference = ThemeMode | 'system'

export const THEME_STORAGE_KEY = 'theme'

/** Class on <html> while the public site is light. */
export const LIGHT_CLASS = 'light'
/** Class on <html> while the admin is dark. */
export const DARK_ADMIN_CLASS = 'dark-admin'
/** How often an open page checks the sun, in milliseconds. */
const SUN_CHECK_INTERVAL = 60_000
/** Height of the sun when the horizon glows most, in degrees. */
const GLOW_HEIGHT = 1
/** Distance from that height at which the glow is gone, in degrees. */
const GLOW_RANGE = 14

/** The mode each press of the public theme button leads to. */
export const NEXT_MODE: Record<ThemeMode, ThemeMode> = { dark: 'light', light: 'balance', balance: 'dark' }

/** Inlined in <head> so the right theme is set before first paint. */
export const themeBootstrapScript = `
(function () {
  var stored;
  try { stored = localStorage.getItem('${THEME_STORAGE_KEY}'); } catch (e) {}
  var choice = stored === 'light' || stored === 'dark' || stored === 'balance' ? stored : 'system';
  var light = choice === 'light';
  if (choice === 'balance') light = (${sunHeight.toString()})(Date.now(), ${CENTRE.join(', ')}) > ${SUNRISE_HEIGHT};
  if (choice === 'system') light = window.matchMedia('(prefers-color-scheme: light)').matches;
  var root = document.documentElement;
  root.dataset.themeChoice = choice;
  root.classList.toggle('${LIGHT_CLASS}', light);
  root.classList.toggle('${DARK_ADMIN_CLASS}', !light);
})();
`

function toPreference(stored: string | null | undefined): ThemePreference {
  return stored === 'light' || stored === 'dark' || stored === 'balance' ? stored : 'system'
}

export function readPreference(): ThemePreference {
  return toPreference(document.documentElement.dataset.themeChoice)
}

export function readMode(): ThemeMode {
  if (readPreference() === 'balance') return 'balance'
  return isPaintedLight() ? 'light' : 'dark'
}

export function isSunUpInLubumbashi(): boolean {
  return isSunUp(Date.now(), ...CENTRE)
}

function isPaintedLight(): boolean {
  return document.documentElement.classList.contains(LIGHT_CLASS)
}

function shouldBeLight(preference: ThemePreference): boolean {
  if (preference === 'balance') return isSunUpInLubumbashi()
  if (preference === 'system') return window.matchMedia('(prefers-color-scheme: light)').matches
  return preference === 'light'
}

function paintGlow(preference: ThemePreference) {
  const distance = Math.abs(sunHeight(Date.now(), ...CENTRE) - GLOW_HEIGHT)
  const glow = preference === 'balance' ? Math.max(0, 1 - distance / GLOW_RANGE) : 0
  document.documentElement.style.setProperty('--dusk', glow.toFixed(2))
}

function paint(preference: ThemePreference) {
  const root = document.documentElement
  const light = shouldBeLight(preference)

  root.classList.add('theme-switching')
  root.dataset.themeChoice = preference
  root.classList.toggle(LIGHT_CLASS, light)
  root.classList.toggle(DARK_ADMIN_CLASS, !light)
  paintGlow(preference)

  requestAnimationFrame(() => {
    requestAnimationFrame(() => root.classList.remove('theme-switching'))
  })
}

function save(preference: ThemePreference) {
  try {
    if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    return
  }
}

export function applyPreference(preference: ThemePreference) {
  paint(preference)
  save(preference)
}

export function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme-choice'] })
  return () => observer.disconnect()
}

export function keepThemeCurrent(): () => void {
  const deviceTheme = window.matchMedia('(prefers-color-scheme: light)')
  const repaintIfChanged = () => {
    const preference = readPreference()
    if (shouldBeLight(preference) !== isPaintedLight()) paint(preference)
    else paintGlow(preference)
  }
  const followOtherTab = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) paint(toPreference(event.newValue))
  }

  repaintIfChanged()
  const timer = setInterval(repaintIfChanged, SUN_CHECK_INTERVAL)
  deviceTheme.addEventListener('change', repaintIfChanged)
  window.addEventListener('storage', followOtherTab)
  return () => {
    clearInterval(timer)
    deviceTheme.removeEventListener('change', repaintIfChanged)
    window.removeEventListener('storage', followOtherTab)
  }
}
