import type { Turn } from '@/components/universe/hand-turn'

type TurnInput = {
  /** Area of the page that can be dragged. */
  stage: HTMLElement
  signal: AbortSignal
  canTurn: () => boolean
  onTurn: (turn: Turn) => void
}

/** Turn made by dragging across the shorter side of the window, in radians. */
const DRAG_ACROSS = Math.PI * 1.5
/** Turn made by one press of the button or an arrow key, in radians. */
const PRESS_TURN = Math.PI / 6
const PRESS_TILT = Math.PI / 18

const KEY_TURNS: Record<string, Turn> = {
  ArrowLeft: { yaw: PRESS_TURN, pitch: 0 },
  ArrowRight: { yaw: -PRESS_TURN, pitch: 0 },
  ArrowUp: { yaw: 0, pitch: PRESS_TILT },
  ArrowDown: { yaw: 0, pitch: -PRESS_TILT },
}

function startsOnContent(event: PointerEvent): boolean {
  return (event.target as Element).closest('a, button, [data-words]') !== null
}

export function turnByDragging({ stage, signal, canTurn, onTurn }: TurnInput) {
  let hand: { id: number; x: number; y: number } | null = null

  function grab(event: PointerEvent) {
    const isPlainPress = event.button === 0 && !event.ctrlKey
    if (hand || !isPlainPress || startsOnContent(event) || !canTurn()) return
    hand = { id: event.pointerId, x: event.clientX, y: event.clientY }
    stage.setPointerCapture(event.pointerId)
    stage.toggleAttribute('data-turning', true)
  }

  function drag(event: PointerEvent) {
    if (event.pointerId !== hand?.id) return
    if (event.buttons === 0) return release(event)
    const perPixel = DRAG_ACROSS / Math.min(window.innerWidth, window.innerHeight)
    onTurn({ yaw: (hand.x - event.clientX) * perPixel, pitch: (hand.y - event.clientY) * perPixel })
    hand = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== hand?.id) return
    hand = null
    stage.toggleAttribute('data-turning', false)
  }

  stage.addEventListener('pointerdown', grab, { signal })
  stage.addEventListener('pointermove', drag, { signal })
  stage.addEventListener('pointerup', release, { signal })
  stage.addEventListener('pointercancel', release, { signal })
  stage.addEventListener('lostpointercapture', release, { signal })
}

export function turnForKey(key: string): Turn | null {
  return KEY_TURNS[key] ?? null
}

export const TURN_FOR_PRESS = KEY_TURNS.ArrowRight
