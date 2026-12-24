import { BlogSearch } from '@/components/blog-search'
import { FeaturedBlogCard } from '@/components/featured-blog-card'
import { FilterBar } from '@/components/filter-bar'
import { NewsletterForm } from '@/components/newsletter-form'
import { PostRow } from '@/components/post-row'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getPublishedPosts } from '@/lib/content'
import { filterPostsByCategory, groupPostsByYear, POST_FILTERS, searchPosts, selectFeaturedPost } from '@/lib/filters'
import type { SiteLocale } from '@/lib/locale'
import { FRENCH_CATEGORY_LABELS } from '@/lib/post-labels'
import { BlogHero, BookSpines, YearOfPosts } from './library-sections'
import '../ink-page.css'
import '../sky-page.css'
import './blog-library.css'

const LABELS = {
  en: {
    filter: 'Filter articles by category',
    none: 'No articles match that search yet.',
    count: (total: number) => `${total} ${total === 1 ? 'article' : 'articles'}`,
  },
  fr: {
    filter: 'Filtrer les articles par catégorie',
    none: 'Aucun article ne correspond à cette recherche pour le moment.',
    count: (total: number) => `${total} ${total > 1 ? 'articles' : 'article'}`,
  },
}

type BlogSearchParams = { category?: string | string[]; q?: string | string[] }

function readFilters({ category, q }: BlogSearchParams) {
  return {
    active: POST_FILTERS.find((option) => option === category) ?? 'All',
    query: Array.isArray(q) ? (q[0] ?? '') : (q ?? ''),
  }
}

export async function BlogIndexView({ locale, searchParams }: { locale: SiteLocale; searchParams: Promise<BlogSearchParams> }) {
  const labels = LABELS[locale]
  const { active, query } = readFilters(await searchParams)
  const posts = await getPublishedPosts(locale)
  const featured = selectFeaturedPost(posts)
  const found = searchPosts(filterPostsByCategory(posts, active), query)

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />
      <main className="flex-1">
        <BlogHero featured={featured} locale={locale}>
          {featured && <FeaturedBlogCard post={featured} locale={locale} />}
          <BookSpines posts={posts.filter((post) => post !== featured)} locale={locale} />
        </BlogHero>
        <section id="all-articles" aria-label="Articles" className="sky-shell blog-library">
          <div className="sky-filters">
            <BlogSearch query={query} locale={locale} />
            <FilterBar
              options={POST_FILTERS}
              active={active}
              label={labels.filter}
              size="blog"
              labels={locale === 'fr' ? FRENCH_CATEGORY_LABELS : undefined}
            />
            <p role="status">{labels.count(found.length)}</p>
          </div>
          {found.length === 0 && <p className="blog-library-empty">{labels.none}</p>}
          {groupPostsByYear(found).map(({ year, posts: written }) => (
            <YearOfPosts key={year} year={year}>
              {written.map((post) => <PostRow key={post.slug} post={post} locale={locale} />)}
            </YearOfPosts>
          ))}
        </section>
        <NewsletterForm locale={locale} band />
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}
