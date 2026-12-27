'use client'

import { useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { watchPageOpenings, type PageOpenings } from '@/lib/page-openings'

export function OpenPagesAtTop() {
  const pathname = usePathname()
  const openings = useRef<PageOpenings | null>(null)

  useLayoutEffect(() => {
    openings.current = watchPageOpenings(window)
    return () => openings.current?.stop()
  }, [])

  useLayoutEffect(() => {
    openings.current?.open()
  }, [pathname])

  return null
}
