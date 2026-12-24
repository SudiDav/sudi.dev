import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OpeningScene } from '@/app/(english)/home-journey/opening-scene'
import { getLocalizedSiteSettings } from '@/lib/site'

describe('home universe picture', () => {
  it('shows the complete universe still while WebGL is unavailable or loading', async () => {
    const settings = await getLocalizedSiteSettings('en')
    const markup = renderToStaticMarkup(createElement(OpeningScene, { locale: 'en', settings, projects: [] }))
    expect(markup).toContain('universe-night')
    expect(markup).toContain('universe-day')
    expect(markup).toContain('Yin-yang sculpture above the S mark, circled by five planets')
  })
})
