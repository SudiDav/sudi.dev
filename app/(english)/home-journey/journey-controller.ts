import { LAST_STOP } from '@/components/universe/camera-path'
import type { Turn } from '@/components/universe/hand-turn'
import type { PlanetOnScreen, UniverseEngine } from '@/components/universe/universe-engine'
import { LIGHT_CLASS, subscribeToTheme } from '@/lib/theme'
import { fadeThrough } from './fade-through'
import { openingLayout, orbitView } from './journey-scroll'
import { turnByDragging } from './turn-input'

export type JourneyStatus = 'waiting' | 'alive' | 'still'

type Parts = { root: HTMLElement; canvas: HTMLCanvasElement; onStatus: (status: JourneyStatus) => void }

/** Same condition as the moving layout in journey.css. */
const MOVING_LAYOUT =
  '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-width: 20rem) and ((min-height: 34rem) or ((max-width: 44rem) and (min-height: 28rem)))'
/** Pointers that can rest on something without pressing it, such as a mouse. */
const CAN_HOVER = '(hover: hover)'
/** Distance between a planet's edge and its name, in pixels. */
const NAME_GAP = 2
/** Largest distance from a scene's resting place that still shows it whole, as a share of the scene. */
const NEAR_ENOUGH = 0.03

function progressOf(stage: HTMLElement): number {
  const { top, height } = stage.getBoundingClientRect()
  return Math.min(1, Math.max(0, -top / (height - window.innerHeight)))
}

function isOnScreen(stage: HTMLElement): boolean {
  const { top, bottom } = stage.getBoundingClientRect()
  return bottom > 0 && top < window.innerHeight
}

export class JourneyController {
  private readonly root: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly onStatus: Parts['onStatus']
  private readonly opening: HTMLElement
  private readonly orbit: HTMLElement
  private readonly words: HTMLElement
  private readonly names: Map<string, HTMLElement>
  private readonly steps: HTMLElement[]
  private readonly stops: HTMLElement[]
  private readonly movingLayout = window.matchMedia(MOVING_LAYOUT)
  private readonly canHover = window.matchMedia(CAN_HOVER)
  private readonly listeners = new AbortController()
  private stopFollowingTheme = () => {}
  private universe: UniverseEngine | null = null
  private hasRequestedUniverse = false
  /** True once the 3D scene has failed and the pictures have taken its place. */
  private isStill = false
  private isFading = false

  constructor({ root, canvas, onStatus }: Parts) {
    const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const findAll = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)]
    this.root = root
    this.canvas = canvas
    this.onStatus = onStatus
    this.opening = find('[data-stage="opening"]')
    this.orbit = find('[data-stage="orbit"]')
    this.words = find('[data-words]')
    this.names = new Map(findAll('[data-planet]').map((name) => [name.dataset.planet!, name]))
    this.steps = findAll('[data-step]')
    this.stops = findAll('[data-stop]')
  }

  start() {
    const { signal } = this.listeners
    window.addEventListener('scroll', this.follow, { passive: true, signal })
    window.addEventListener('resize', this.follow, { signal })
    this.movingLayout.addEventListener('change', this.begin, { signal })
    this.root.addEventListener('click', this.visitChosenPlanet, { signal })
    this.root.addEventListener('focusin', this.revealFocused, { signal })
    this.names.forEach((name) => {
      name.addEventListener('pointerleave', this.follow, { signal })
      name.addEventListener('blur', this.follow, { signal })
    })
    turnByDragging({
      stage: this.opening,
      signal,
      canTurn: () => this.universe !== null && this.root.dataset.scene === 'intro',
      onTurn: (turn) => this.turnBy(turn),
    })
    this.stopFollowingTheme = subscribeToTheme(this.paint)
    this.begin()
  }

  stop() {
    this.listeners.abort()
    this.stopFollowingTheme()
    this.universe?.dispose()
    this.universe = null
  }

  setPaused(paused: boolean) {
    this.universe?.setPaused(paused)
  }

  turnBy(turn: Turn) {
    this.universe?.turnBy(turn)
  }

  resetTurn() {
    this.universe?.resetTurn()
  }

  private readonly begin = () => {
    if (this.movingLayout.matches && !this.hasRequestedUniverse) void this.loadUniverse()
    this.follow()
  }

  private async loadUniverse() {
    this.hasRequestedUniverse = true
    try {
      const { canDrawUniverse, loadCosmos, UniverseEngine } = await import('@/components/universe/universe-engine')
      if (!canDrawUniverse()) return this.standStill()
      const cosmos = await loadCosmos()
      if (this.listeners.signal.aborted) return
      this.universe = new UniverseEngine(this.canvas, cosmos, { onFrame: this.placeNames, onUnavailable: this.standStill })
      this.paint()
      this.onStatus('alive')
      this.follow()
    } catch {
      this.standStill()
    }
  }

  private readonly standStill = () => {
    if (this.listeners.signal.aborted) return
    this.universe?.dispose()
    this.universe = null
    this.isStill = true
    this.onStatus('still')
  }

  private readonly paint = () => {
    this.universe?.setLight(document.documentElement.classList.contains(LIGHT_CLASS))
  }

  private isMoving(): boolean {
    return this.movingLayout.matches && !this.isStill
  }

  private readonly follow = () => {
    if (!this.isMoving()) {
      this.universe?.show(null)
      return
    }
    const isOrbiting = isOnScreen(this.orbit)
    const isOpening = isOnScreen(this.opening)
    if (isOpening) this.followOpening(!isOrbiting)
    if (isOrbiting) this.followOrbit()
    if (!isOpening && !isOrbiting) {
      this.root.dataset.scene = 'away'
      this.universe?.show(null)
    }
  }

  private followOpening(leads: boolean) {
    const screen = { width: window.innerWidth, height: window.innerHeight }
    const { top } = this.opening.getBoundingClientRect()
    const wordsEnd = (top + window.scrollY + this.words.offsetTop + this.words.offsetHeight) / screen.height
    const { part, view, styles } = openingLayout({ progress: progressOf(this.opening), screen, wordsEnd })
    for (const [name, value] of Object.entries(styles)) this.opening.style.setProperty(name, value)
    if (!leads) return
    this.raiseSkyWith(this.opening)
    this.root.dataset.scene = part
    this.universe?.show(view)
  }

  private followOrbit() {
    const progress = progressOf(this.orbit)
    const current = Math.round(progress * LAST_STOP)
    this.steps.forEach((step, index) => step.toggleAttribute('data-current', index === current))
    this.stops.forEach((stop, index) => {
      if (index + 1 === current) stop.setAttribute('aria-current', 'step')
      else stop.removeAttribute('aria-current')
    })
    this.raiseSkyWith(this.orbit)
    this.root.dataset.scene = 'orbit'
    this.universe?.show(orbitView(progress, { width: window.innerWidth, height: window.innerHeight }))
  }

  private raiseSkyWith(stage: HTMLElement) {
    const { bottom } = stage.getBoundingClientRect()
    this.root.style.setProperty('--sky-rise', `${Math.min(0, bottom - window.innerHeight)}px`)
  }

  private readonly placeNames = (planets: PlanetOnScreen[]) => {
    if (this.root.dataset.scene !== 'intro') return
    const top = Math.max(0, this.opening.getBoundingClientRect().top)
    for (const { id, x, y, radius, hidden } of planets) {
      const above = `calc(${y - top - radius - NAME_GAP}px - 100%)`
      const below = `${y - top + radius + NAME_GAP}px`
      const name = this.names.get(id)
      if (!name || this.isHeld(name)) continue
      name.style.setProperty('translate', `calc(${x}px - 50%) ${id === 'energy' ? above : below}`)
      name.toggleAttribute('data-hidden', hidden)
    }
  }

  private isHeld(name: HTMLElement): boolean {
    return name.matches(':focus-visible') || (this.canHover.matches && name.matches(':hover'))
  }

  private readonly visitChosenPlanet = (event: MouseEvent) => {
    const chosen = (event.target as Element).closest<HTMLElement>('[data-visit]')
    if (!chosen) return
    const stop = Number(chosen.dataset.visit)
    const isFarAway = this.isMoving() && this.root.dataset.scene !== 'orbit'
    if (isFarAway) void this.fadeTo(stop)
    else this.visit(stop, 'smooth')
  }

  private async fadeTo(stop: number) {
    if (this.isFading) return
    this.isFading = true
    await fadeThrough([this.canvas, this.opening, this.orbit], () => {
      if (!this.listeners.signal.aborted) this.visit(stop, 'instant')
    })
    this.isFading = false
  }

  private visit(stop: number, behavior: ScrollBehavior) {
    this.goTo(this.orbit, stop / LAST_STOP, behavior)
    this.stops[stop - 1].focus({ preventScroll: true })
  }

  private readonly revealFocused = ({ target }: FocusEvent) => {
    const focused = target as Element
    const scene = focused.closest<HTMLElement>('[data-shown-at]')
    if (!scene || !this.isMoving() || !focused.matches(':focus-visible')) return
    const stage = scene.closest<HTMLElement>('[data-stage]')!
    const place = Number(scene.dataset.shownAt)
    if (Math.abs(progressOf(stage) - place) > NEAR_ENOUGH) this.goTo(stage, place, 'instant')
  }

  private goTo(stage: HTMLElement, place: number, behavior: ScrollBehavior) {
    const { top, height } = stage.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + top + (height - window.innerHeight) * place, behavior })
  }
}
