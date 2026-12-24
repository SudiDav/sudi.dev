export type IndexNowPost = { slug: string; status?: string; translated: boolean }

const SITE = 'https://sudi.dev'
const KEY_LOCATION = SITE + '/indexnow.txt'
const SECTIONS = ['', '/blog', '/work', '/about', '/privacy']

// These English route files also implement the French views.
const SHARED_VIEWS = new Map([
  ['app/(english)/home-view.tsx', ''],
  ['app/(english)/home-ground.tsx', ''],
  ['app/(english)/home-journey/journey-copy.ts', ''],
  ['components/universe/planets.ts', ''],
  ['app/(english)/about/page.tsx', '/about'],
  ['app/(english)/about/about-hero.tsx', '/about'],
  ['app/(english)/about/about-copy.ts', '/about'],
  ['app/(english)/about/about-sections.tsx', '/about'],
  ['app/(english)/about/career-route.tsx', '/about'],
  ['app/(english)/about/career.ts', '/about'],
  ['app/(english)/work/page.tsx', '/work'],
  ['app/(english)/privacy/page.tsx', '/privacy'],
  ['app/(english)/blog/views.tsx', '/blog'],
])

function publicPosts(posts: IndexNowPost[]) {
  return new Map(posts
    .filter(post => post.status === undefined || post.status === 'Published')
    .map(post => [post.slug, post]))
}

/** Only notify an article URL if it is public now or was public before removal. */
export function changedPublicUrls(
  changedPaths: string[],
  beforePosts: IndexNowPost[],
  afterPosts: IndexNowPost[],
): string[] {
  const urls = new Set<string>()
  const before = publicPosts(beforePosts)
  const after = publicPosts(afterPosts)
  const lists = new Set<string>()

  for (const path of changedPaths) {
    const article = /^content\/(fr\/)?posts\/([\w-]+)\.mdx$/.exec(path)
    if (article) {
      const [, frenchOnly, slug] = article
      const previous = before.get(slug)
      const current = after.get(slug)
      if (!previous && !current) continue
      const translationChanged = Boolean(previous?.translated) !== Boolean(current?.translated)
      if (!frenchOnly || translationChanged) urls.add(`${SITE}/blog/${slug}`)
      if (!frenchOnly) lists.add('')
      if (previous?.translated || current?.translated) {
        urls.add(`${SITE}/fr/blog/${slug}`)
        lists.add('/fr')
      }
      continue
    }

    if (/^content\/(fr\/)?projects\//.test(path)) {
      const locales = path.startsWith('content/fr/') ? ['/fr'] : ['', '/fr']
      for (const locale of locales) {
        urls.add(SITE + locale)
        urls.add(SITE + locale + '/work')
      }
    }

    const card = /^public\/images\/social\/sudi-(en|fr)\.jpg$/.exec(path)
    if (card || ['content/site.json', 'lib/seo.ts', 'lib/locale.ts'].includes(path)) {
      for (const locale of ['en', 'fr']) {
        if (card && card[1] !== locale) continue
        for (const section of SECTIONS) urls.add(SITE + (locale === 'fr' ? '/fr' : '') + section)
      }
    }

    const shared = SHARED_VIEWS.get(path)
    if (shared !== undefined) {
      urls.add(SITE + shared)
      urls.add(SITE + '/fr' + shared)
      if (shared === '/blog') {
        for (const { slug, translated } of after.values()) {
          urls.add(`${SITE}/blog/${slug}`)
          if (translated) urls.add(`${SITE}/fr/blog/${slug}`)
        }
      }
      continue
    }

    const page = /^app\/(\(english\)|fr)(\/(?:work|about|blog|privacy))?\/page\.tsx$/.exec(path)
    if (page) urls.add(SITE + (page[1] === 'fr' ? '/fr' : '') + (page[2] ?? ''))
  }

  for (const locale of lists) urls.add(SITE + locale)
  for (const locale of lists) urls.add(SITE + locale + '/blog')
  return [...urls]
}

export async function notifyIndexNow(urls: string[], key: string, fetcher: typeof fetch = fetch) {
  if (!urls.length) return false
  if (!/^[a-f0-9]{32,128}$/i.test(key)) throw new Error('Invalid IndexNow verification key.')
  const verification = await fetcher(KEY_LOCATION, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (!verification.ok || (await verification.text()).trim() !== key) {
    throw new Error('Production IndexNow key verification failed.')
  }
  return submitIndexNow(urls, key, fetcher)
}

export async function submitIndexNow(urls: string[], key: string, fetcher: typeof fetch = fetch) {
  if (!urls.length) return false
  const response = await fetcher('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'sudi.dev', key, keyLocation: KEY_LOCATION, urlList: urls }),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  })
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow submission failed (${response.status})`)
  }
  return true
}
