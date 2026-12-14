import { renderToReadableStream } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import HomePage from './page'
import FrenchHomePage from '@/app/fr/page'
import * as site from '@/lib/site'

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}))

describe.each([
  {
    locale: 'en' as const,
    page: HomePage,
    invitation: 'I help teams build new software and improve the systems they already use.',
    label: 'Request a free 30-minute call',
    panel: 'Have a project in mind?',
    proof: 'Selected client work',
  },
  {
    locale: 'fr' as const,
    page: FrenchHomePage,
    invitation: 'J’aide les équipes à créer de nouveaux logiciels et à améliorer les systèmes qu’elles utilisent déjà.',
    label: 'Demander un appel gratuit de 30 minutes',
    panel: 'Vous avez un projet en tête ?',
    proof: 'Quelques projets clients',
  },
])('$locale homepage project invitations', ({ locale, page, invitation, label, panel, proof }) => {
  let markup: string
  let intro: string

  beforeAll(async () => {
    const settings = await site.getLocalizedSiteSettings(locale)
    vi.spyOn(site, 'getLocalizedSiteSettings').mockResolvedValueOnce({ ...settings, bookingUrls: {} })
    const stream = await renderToReadableStream(await page())
    await stream.allReady
    markup = await new Response(stream).text()
    const sceneStart = markup.indexOf('class="portfolio-world"')
    expect(sceneStart).toBeGreaterThan(0)
    intro = markup.slice(0, sceneStart)
  })

  it('invites software projects across industries', () => {
    expect(intro).toContain(invitation)
  })

  it('offers one direct call request in the hero without a second contact panel', async () => {
    const { email } = await site.getSettings()

    expect(email).toBe('hello@sudi.dev')
    expect(intro).toContain('id="contact"')
    expect(intro).toMatch(/<button [^>]*aria-haspopup="dialog"[^>]*>/)
    expect(intro).not.toContain('mailto:')
    expect(intro).toContain(email)
    expect(intro).toContain(label)
    expect(markup.match(/id="contact"/g)).toHaveLength(1)
    expect(markup).not.toContain(panel)
  })

  it('omits the client proof lines', () => {
    expect(markup).not.toContain(proof)
  })
})
