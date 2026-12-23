import { applyPreference, LIGHT_CLASS, type ThemePreference } from './theme'

function growCircleFrom(button: HTMLElement) {
  const { left, top, width, height } = button.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: 750, easing: 'cubic-bezier(.4, 0, .1, 1)', pseudoElement: '::view-transition-new(root)' },
  )
}

export function revealTheme(preference: ThemePreference, button: HTMLElement) {
  const root = document.documentElement
  const wasLight = root.classList.contains(LIGHT_CLASS)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion || !document.startViewTransition) {
    applyPreference(preference)
    return
  }

  const transition = document.startViewTransition(() => applyPreference(preference))
  const revealIfChanged = () => {
    if (root.classList.contains(LIGHT_CLASS) !== wasLight) growCircleFrom(button)
  }
  const ignoreSkippedAnimation = () => undefined
  transition.ready.then(revealIfChanged, ignoreSkippedAnimation)
}
