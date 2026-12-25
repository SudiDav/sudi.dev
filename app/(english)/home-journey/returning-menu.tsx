'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import './returning-menu.css'

/** Smallest scroll that counts as a change of direction, in pixels. */
const SMALLEST_MOVE = 6

export function ReturningMenu({ children }: { children: ReactNode }) {
  const lastPlace = useRef(0)
  const [isBack, setIsBack] = useState(false)

  useEffect(() => {
    lastPlace.current = window.scrollY
    function followScroll() {
      const place = window.scrollY
      const move = place - lastPlace.current
      if (place > 0 && Math.abs(move) < SMALLEST_MOVE) return
      lastPlace.current = place
      setIsBack(place > 0 && move < 0)
    }
    window.addEventListener('scroll', followScroll, { passive: true })
    return () => window.removeEventListener('scroll', followScroll)
  }, [])

  return (
    <div className="returning-menu" data-back={isBack || undefined} onFocus={() => setIsBack(window.scrollY > 0)}>
      {children}
    </div>
  )
}
