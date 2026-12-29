import type { UniverseView } from '@/components/universe/camera-path'
import { between, smooth } from '@/components/universe/easing'

type Screen = { width: number; height: number }

type OpeningScroll = {
  /** Place in the opening scene, from 0 to 1. */
  progress: number
  screen: Screen
  /** Bottom of the opening words, as a share of the screen height. */
  wordsEnd: number
}

type OpeningLayout = {
  part: 'intro' | 'turning' | 'split'
  view: UniverseView
  /** Custom properties the opening styles read. */
  styles: Record<string, string>
}

/** Widest phone layout, in pixels; same as in journey-moving.css. */
const PHONE_WIDTH = 704
/** Heights between which a phone goes from short to normal, in pixels; the taller one is also in journey-moving.css. */
const SHORT_PHONE = { from: 512, to: 576 }
/** Height the buttons take at the bottom of a phone, in pixels. */
const PHONE_BUTTONS = 72
/** Room left under the sculpture on a short phone, where the buttons sit beside it, in pixels. */
const SHORT_PHONE_MARGIN = 40
/** Height of the whole sculpture on a tall screen, as a share of the screen height. */
const SCULPTURE_HEIGHT = 0.32
/** Middle of the sculpture before it is moved, as a share of the screen height. */
const SCULPTURE_MIDDLE = 0.45
const TURNING_FROM = 0.2
const SPLIT_FROM = 0.66

function openingPart(progress: number): OpeningLayout['part'] {
  if (progress < TURNING_FROM) return 'intro'
  return progress < SPLIT_FROM ? 'turning' : 'split'
}

function symbolRadius(opened: number, { width, height }: Screen): number {
  const closed = Math.min(height * 0.36, width * 0.42)
  const fillsScreen = Math.hypot(width, height) * 0.62
  return closed * (fillsScreen / closed) ** smooth(opened)
}

function shortness(height: number): number {
  return 1 - between(height, SHORT_PHONE.from, SHORT_PHONE.to)
}

function roomBelow({ width, height }: Screen): number {
  if (width > PHONE_WIDTH) return 0
  return PHONE_BUTTONS - (PHONE_BUTTONS - SHORT_PHONE_MARGIN) * shortness(height)
}

function freeSpace(screen: Screen, wordsEnd: number): { top: number; bottom: number } {
  return { top: Math.min(wordsEnd, 0.9), bottom: 1 - roomBelow(screen) / screen.height }
}

function openingShift(travel: number, screen: Screen, wordsEnd: number): [number, number] {
  const remaining = 1 - smooth(travel)
  if (screen.width >= screen.height) return [0.2 * remaining, 0]
  const { top, bottom } = freeSpace(screen, wordsEnd)
  return [0, Math.min(0.44, (top + bottom) / 2 - SCULPTURE_MIDDLE) * remaining]
}

function openingStepBack(screen: Screen, wordsEnd: number): number {
  if (screen.width >= screen.height) return 1
  if (screen.width > PHONE_WIDTH) return 1.38
  const { top, bottom } = freeSpace(screen, wordsEnd)
  const tooSmallBy = SCULPTURE_HEIGHT / Math.max(bottom - top, 0.01)
  return 1.38 * Math.min(1.5, Math.max(1, tooSmallBy))
}

export function openingLayout({ progress, screen, wordsEnd }: OpeningScroll): OpeningLayout {
  const travel = between(progress, 0.04, 0.44)
  const opened = between(progress, 0.44, 0.72)
  const radius = symbolRadius(opened, screen)
  return {
    part: openingPart(progress),
    view: {
      scene: 'opening',
      travel,
      opened,
      radius,
      stepBack: openingStepBack(screen, wordsEnd),
      shift: openingShift(travel, screen, wordsEnd),
    },
    styles: {
      '--intro-shown': String(1 - between(progress, 0.05, 0.28)),
      '--names-shown': String(1 - between(progress, 0, TURNING_FROM)),
      '--disc-shown': String(between(progress, 0.41, 0.46)),
      '--seeds-shown': String(1 - between(progress, 0.56, SPLIT_FROM)),
      '--split-shown': String(between(progress, SPLIT_FROM, 0.78)),
      '--disc-radius': `${radius}px`,
    },
  }
}

export function orbitView(progress: number, { width, height }: Screen): UniverseView {
  if (width >= height) return { scene: 'orbit', progress, shift: [0.17, 0] }
  return { scene: 'orbit', progress, shift: [0, -0.1 - 0.07 * shortness(height)] }
}
