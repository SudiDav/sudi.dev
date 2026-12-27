'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Pause, Play, Rotate3d } from 'lucide-react'
import type { SiteLocale } from '@/lib/locale'
import { JourneyController, type JourneyStatus } from './journey-controller'
import { JOURNEY_COPY } from './journey-copy'
import { TURN_FOR_PRESS, turnForKey } from './turn-input'
import './journey.css'
import './journey-moving.css'

export function Journey({ locale, children }: { locale: SiteLocale; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const controller = useRef<JourneyController | null>(null)
  const [status, setStatus] = useState<JourneyStatus>('waiting')
  const [paused, setPaused] = useState(false)
  const copy = JOURNEY_COPY[locale]

  useEffect(() => {
    if (!root.current || !canvas.current) return
    const journey = new JourneyController({ root: root.current, canvas: canvas.current, onStatus: setStatus })
    controller.current = journey
    journey.start()
    return () => journey.stop()
  }, [])

  function togglePause() {
    controller.current?.setPaused(!paused)
    setPaused(!paused)
  }

  function turnWithKeys(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const turn = turnForKey(event.key)
    if (!turn && event.key !== 'Home') return
    event.preventDefault()
    if (turn) controller.current?.turnBy(turn)
    else controller.current?.resetTurn()
  }

  return (
    <div ref={root} className="journey" data-status={status}>
      <div className="journey-sky ink-band" aria-hidden="true"><canvas ref={canvas} /></div>
      {status === 'alive' && (
        <button type="button" className="journey-pause" onClick={togglePause} aria-label={paused ? copy.resume : copy.pause}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
      {status === 'alive' && (
        <button
          type="button"
          className="journey-turn"
          onClick={() => controller.current?.turnBy(TURN_FOR_PRESS)}
          onKeyDown={turnWithKeys}
          aria-label={copy.turnLabel}
        >
          <Rotate3d size={16} aria-hidden="true" />
          <span>{copy.turn}</span>
        </button>
      )}
      {children}
    </div>
  )
}
