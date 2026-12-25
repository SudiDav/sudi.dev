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

function openingShift(travel: number, { width, height }: Screen, wordsEnd: number): [number, number] {
  const remaining = 1 - smooth(travel)
  if (width >= height) return [0.2 * remaining, 0]
  const middleOfFreeSpace = (Math.min(wordsEnd, 0.9) + 1) / 2
  return [0, Math.min(0.44, middleOfFreeSpace - 0.45) * remaining]
}

export function openingLayout({ progress, screen, wordsEnd }: OpeningScroll): OpeningLayout {
  const travel = between(progress, 0.04, 0.44)
  const opened = between(progress, 0.44, 0.72)
  const radius = symbolRadius(opened, screen)
  return {
    part: openingPart(progress),
    view: { scene: 'opening', travel, opened, radius, shift: openingShift(travel, screen, wordsEnd) },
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
  return { scene: 'orbit', progress, shift: width < height ? [0, -0.17] : [0.17, 0] }
}
