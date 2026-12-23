import { describe, expect, it, vi } from 'vitest'
import { changedPublicUrls, submitIndexNow, notifyIndexNow } from './indexnow'

const post = (slug: string, status?: string) => ({ slug, status, translated: true })

describe('IndexNow URLs', () => {
  it('includes changed published English and French article URLs and list pages, excluding drafts', () => {
    expect(changedPublicUrls(
      ['content/posts/updated.mdx', 'content/posts/draft.mdx'],
      [post('updated'), post('draft', 'Draft')],
      [post('updated'), post('draft', 'Draft')],
    )).toEqual([
      'https://sudi.dev/blog/updated',
      'https://sudi.dev/fr/blog/updated',
      'https://sudi.dev',
      'https://sudi.dev/fr',
      'https://sudi.dev/blog',
      'https://sudi.dev/fr/blog',
    ])
  })

  it('includes prior public article URLs when a post is deleted or unpublished', () => {
    expect(changedPublicUrls(
      ['content/posts/deleted.mdx', 'content/posts/unpublished.mdx'],
      [post('deleted'), post('unpublished')],
      [],
    )).toContain('https://sudi.dev/fr/blog/deleted')
    expect(changedPublicUrls(
      ['content/posts/unpublished.mdx'],
      [post('unpublished')],
      [post('unpublished', 'Archived')],
    )).toContain('https://sudi.dev/blog/unpublished')
  })

  it('includes public site, project, share preview, and settings changes', () => {
    expect(changedPublicUrls(
      ['content/site.json', 'content/projects/example.mdx', 'public/images/social/card.jpg'],
      [],
      [],
    )).toContain('https://sudi.dev/fr/about')
  })

  it('submits only to IndexNow with the explicit public key location and accepts 200/202', async () => {
    const fetcher: typeof fetch = async (url: RequestInfo | URL, init?: RequestInit) => {
      expect(url).toBe('https://api.indexnow.org/indexnow')
      expect(JSON.parse(String(init?.body))).toMatchObject({
        host: 'sudi.dev',
        key: 'public-key-token',
        keyLocation: 'https://sudi.dev/indexnow.txt',
        urlList: ['https://sudi.dev/blog/post'],
      })
      return new Response(null, { status: 202 })
    }
    await expect(submitIndexNow(['https://sudi.dev/blog/post'], 'public-key-token', fetcher)).resolves.toBe(true)
  })

  it('surfaces unsuccessful IndexNow responses', async () => {
    await expect(submitIndexNow(['https://sudi.dev/blog/post'], 'public-key-token', async () =>
      new Response('bad key', { status: 403 }),
    )).rejects.toThrow(/403/)
  })

  it('does not invent French URLs for English-only posts or incomplete translations', () => {
    const published = { slug: 'solo', translated: false }
    expect(changedPublicUrls(['content/posts/solo.mdx'], [], [published]))
      .toEqual(['https://sudi.dev/blog/solo', 'https://sudi.dev', 'https://sudi.dev/blog'])
    expect(changedPublicUrls(['content/fr/posts/solo.mdx'], [published], [published])).toEqual([])
  })

  it('includes French-only edits and the English alternate link when a translation is removed', () => {
    const translated = post('example')
    const changes = ['content/fr/posts/example.mdx']
    expect(changedPublicUrls(changes, [translated], [translated])).toEqual([
      'https://sudi.dev/fr/blog/example', 'https://sudi.dev/fr', 'https://sudi.dev/fr/blog',
    ])
    expect(changedPublicUrls(changes, [translated], [{ ...translated, translated: false }]))
      .toEqual(expect.arrayContaining(['https://sudi.dev/blog/example', 'https://sudi.dev/fr/blog/example']))
  })

  it('ignores admin files, drafts, private routes, and unrelated deployments', async () => {
    const changes = ['app/admin/page.tsx', 'content/posts/draft.mdx', 'content/fr/posts/draft.mdx', 'README.md']
    const urls = changedPublicUrls(changes, [], [post('draft', 'Draft')])
    expect(urls).toEqual([])
    await expect(submitIndexNow(urls, 'unused', async () => { throw new Error('unexpected POST') })).resolves.toBe(false)
  })

  it('only sends work and home pages for translated project changes', () => {
    expect(changedPublicUrls(['content/fr/projects/site.mdx'], [], []).sort())
      .toEqual(['https://sudi.dev/fr', 'https://sudi.dev/fr/work'])
  })

  it('checks the live verification file before sending a notification', async () => {
    const key = 'a'.repeat(32)
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('mismatch'))
    await expect(notifyIndexNow(['https://sudi.dev'], key, fetcher)).rejects.toThrow(/verification/)
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(fetcher.mock.calls[0][0]).toBe('https://sudi.dev/indexnow.txt')
  })

  it('accepts a verified batch when IndexNow returns 200', async () => {
    const key = 'b'.repeat(32)
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(key + '\n'))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
    await expect(notifyIndexNow(['https://sudi.dev'], key, fetcher)).resolves.toBe(true)
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(fetcher.mock.calls[1][1]?.method).toBe('POST')
  })
})

describe('shared public views', () => {
  it.each([
    ['home-view.tsx', ''],
    ['about/page.tsx', '/about'],
    ['about/about-hero.tsx', '/about'],
    ['about/about-copy.ts', '/about'],
    ['about/about-sections.tsx', '/about'],
    ['about/career-route.tsx', '/about'],
    ['work/page.tsx', '/work'],
    ['privacy/page.tsx', '/privacy'],
  ])('notifies both languages when %s changes', (file, page) => {
    expect(changedPublicUrls(['app/(english)/' + file], [], []).sort()).toEqual([
      'https://sudi.dev' + page, 'https://sudi.dev/fr' + page,
    ].sort())
  })

  it('covers the shared blog view without inventing translations', () => {
    const posts = [post('paired'), { slug: 'solo', translated: false }, post('hidden', 'Draft')]
    expect(changedPublicUrls(['app/(english)/blog/views.tsx'], posts, posts).sort()).toEqual([
      'https://sudi.dev/blog', 'https://sudi.dev/fr/blog', 'https://sudi.dev/blog/paired',
      'https://sudi.dev/fr/blog/paired', 'https://sudi.dev/blog/solo',
    ].sort())
  })
})
