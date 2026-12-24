import { renderToReadableStream } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import FrenchStoryPage from '@/app/fr/work/[slug]/page'
import FrenchWorkPage from '@/app/fr/work/page'
import sitemap from '@/app/sitemap'
import { getProjects } from '@/lib/content'
import { SITE_URL } from '@/lib/site'
import WorkPage from '../page'
import StoryPage from './page'

vi.mock('server-only', () => ({}))
vi.mock('next/navigation', () => ({
  usePathname: () => '/work',
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => { throw new Error('NOT_FOUND') },
}))

const SLUGS = ['almafrica', 'altech-paygo', 'auction-car', 'bcash-trivia-engine', 'chequepoint', 'ist-school-management', 'wavesops']
const EDITIONS = [
  { locale: 'en' as const, prefix: '', Story: StoryPage, Work: WorkPage, labels: ['The tension', 'The balance'] },
  { locale: 'fr' as const, prefix: '/fr', Story: FrenchStoryPage, Work: FrenchWorkPage, labels: ['La tension', 'L’équilibre'] },
]

async function readText(page: React.ReactNode) {
  const stream = await renderToReadableStream(page)
  await stream.allReady
  const html = await new Response(stream).text()
  return { html, text: html.replace(/<[^>]+>/g, ' ').replaceAll('&#x27;', '\'').replaceAll('&amp;', '&').replaceAll('&quot;', '"') }
}

describe.each(EDITIONS)('$locale project stories', ({ locale, prefix, Story, Work, labels }) => {
  it('Every project has a story page in English and French', async () => {
    const projects = await getProjects(locale)
    expect(projects.map((project) => project.slug).sort()).toEqual(SLUGS)

    for (const { slug, title, tension, balance } of projects) {
      const { text } = await readText(await Story({ params: Promise.resolve({ slug }) }))
      expect(tension, slug).toBeTruthy()
      expect(balance, slug).toBeTruthy()
      for (const expected of [title.split(' — ')[0], tension!, balance!, ...labels]) expect(text, slug).toContain(expected)
    }
  })

  it('An unknown project shows "not found"', async () => {
    await expect(Story({ params: Promise.resolve({ slug: 'no-such-project' }) })).rejects.toThrow('NOT_FOUND')
  })

  it('Old project links still reach the project and its story', async () => {
    const { html } = await readText(await Work({ searchParams: Promise.resolve({}) }))
    for (const slug of SLUGS) {
      const card = html.slice(html.indexOf(`id="${slug}"`)).split('</article>')[0]
      expect(card, slug).toContain(`href="${prefix}/work/${slug}"`)
    }
  })
})

it('Search engines can find every story in both languages', async () => {
  const entries = new Map((await sitemap()).map((entry) => [entry.url, entry.alternates?.languages]))
  for (const slug of SLUGS) {
    const languages = { en: `${SITE_URL}/work/${slug}`, fr: `${SITE_URL}/fr/work/${slug}` }
    expect(entries.get(languages.en), slug).toEqual(languages)
    expect(entries.get(languages.fr), slug).toEqual(languages)
  }
})
