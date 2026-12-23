'use client'

import { useEffect } from 'react'
import { keepThemeCurrent } from '@/lib/theme'

export function ThemeKeeper() {
  useEffect(keepThemeCurrent, [])
  return null
}
