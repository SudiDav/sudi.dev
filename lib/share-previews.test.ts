import { describe, expect, it } from 'vitest'

const base = process.env.TEST_BASE_URL
const sections = [
  ['/work', 'Work', 'Projets'],
  ['/about', 'About', 'À propos'],
  ['/blog', 'Blog', 'Blog'],
  ['/privacy', 'Privacy', 'Confidentialité'],
]

async function readHead(path: string) {
  const response = await fetch(new URL(path, base), {
    headers: { 'user-agent': 'Twitterbot/1.0' },
    signal: AbortSignal.timeout(15000),
  })
  expect(response.status, path).toBe(200)
  const html = await response.text()
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? ''
  const tags = head.match(/<meta\b[^>]+>/gi) ?? []
  function meta(key: string) {
    const matches = tags.filter(tag => tag.includes('"' + key + '"'))
    expect(matches, path + ' ' + key).toHaveLength(1)
    return matches[0].match(/\bcontent="([^"]*)"/i)?.[1]
  }
  return { title: head.match(/<title>([^<]+)<\/title>/)?.[1], meta }
}

describe.skipIf(!base)('rendered share previews', () => {
  it.each(['en', 'fr'])('uses one localized portrait for the %s site and page-specific titles', async locale => {
    const prefix = locale === 'fr' ? '/fr' : ''
    const image = 'https://sudi.dev/images/social/sudi-' + locale + '.jpg'
    const home = await readHead(prefix || '/')
    expect(home.meta('og:image')).toBe(image)
    expect(home.meta('twitter:image')).toBe(image)
    expect(home.meta('twitter:title')).toBe(home.title)
    expect(home.meta('og:image:width')).toBe('1200')
    expect(home.meta('og:image:height')).toBe('630')
    expect(home.meta('og:image:alt')).toContain(locale === 'fr' ? 'Concepteur de systèmes à l’ère de l’IA' : 'Systems builder for the AI era')
    expect(home.meta('twitter:image:alt')).toBe(home.meta('og:image:alt'))
    const asset = await fetch(new URL(new URL(image).pathname, base))
    expect(asset.status).toBe(200)
    expect(asset.headers.get('content-type')).toMatch(/^image\/jpeg/)
    await asset.body?.cancel()

    for (const [path, en, fr] of sections) {
      const label = locale === 'fr' ? fr : en
      const page = await readHead(prefix + path)
      expect(page.title).toBe(label + ' | Sudi M. David')
      expect(page.meta('og:title')).toContain(label)
      expect(page.meta('twitter:title')).toBe(page.meta('og:title'))
      expect(page.meta('twitter:title')).toBe(page.title)
      expect(page.meta('twitter:creator')).toBe(home.meta('twitter:creator'))
      expect(page.meta('twitter:description')).toBe(page.meta('description'))
      expect(page.meta('og:image')).toBe(image)
      expect(page.meta('twitter:image')).toBe(image)
      expect(page.meta('twitter:card')).toBe('summary_large_image')
    }
  }, 20000)

  it.each(['en', 'fr'])('keeps the %s article cover and headline', async locale => {
    const slug = 'outbox-and-inbox-pattern-dotnet-ef-core-postgres'
    const page = await readHead((locale === 'fr' ? '/fr' : '') + '/blog/' + slug)
    const cover = 'https://sudi.dev/images/blog/banners/' + slug + '.' + locale + '.jpg'
    expect(page.meta('og:image')).toBe(cover)
    expect(page.meta('twitter:image')).toBe(cover)
    expect(page.meta('og:title')).toContain(locale === 'fr' ? 'Outbox et Inbox' : 'Outbox and Inbox')
    expect(page.meta('twitter:title')).toBe(page.meta('og:title'))
  })

  it('keeps the original image link working for old shares', async () => {
    const response = await fetch(new URL('/opengraph-image', base))
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toMatch(/^image\//)
    await response.body?.cancel()
  })
})
