import type { ReactNode } from 'react'
import Link from 'next/link'
import type { Post } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import { readingMinutes } from '@/lib/post-labels'

const LABELS = {
  en: {
    lede: 'Thoughts on software, systems, and the human side of building things.',
    start: 'Start here',
    breadcrumb: 'Breadcrumb',
    home: 'Home',
  },
  fr: {
    lede: 'Des réflexions sur les logiciels, les systèmes et la dimension humaine de leur création.',
    start: 'Commencez ici',
    breadcrumb: 'Fil d’Ariane',
    home: 'Accueil',
  },
}

const SPINE_COLOURS: Record<string, string> = {
  '.NET': 'network',
  DevOps: 'operations',
  Craft: 'craft',
  Life: 'life',
  Philosophy: 'philosophy',
}

// Percent of the shelf's height, repeated along the shelf.
const SPINE_HEIGHTS = [92, 84, 97, 88, 100, 82, 94, 86, 90]
const SHELF_CAPACITY = 9

function StartHere({ post, locale }: { post: Post; locale: SiteLocale }) {
  return (
    <div className="blog-start">
      <p className="blog-start-label">{LABELS[locale].start}</p>
      <h2><Link href={localePath(locale, `/blog/${post.slug}`)}>{post.title}</Link></h2>
      <p>{post.excerpt}</p>
    </div>
  )
}

export function BlogHero({ featured, locale, children }: { featured?: Post; locale: SiteLocale; children: ReactNode }) {
  const labels = LABELS[locale]
  return (
    <div className="ink-band">
      <div className="sky-shell blog-hero">
        <div className="blog-hero-text">
          <nav className="sky-path" aria-label={labels.breadcrumb}>
            <Link href={localePath(locale, '/')} aria-label={labels.home}>~</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">blog</span>
          </nav>
          <h1>Blog</h1>
          <p>{labels.lede}</p>
          {featured && <StartHere post={featured} locale={locale} />}
        </div>
        <div className="blog-shelf">{children}</div>
      </div>
    </div>
  )
}

export function BookSpines({ posts, locale }: { posts: Post[]; locale: SiteLocale }) {
  return posts.slice(0, SHELF_CAPACITY).map((post, index) => (
    <Link
      key={post.slug}
      href={localePath(locale, `/blog/${post.slug}`)}
      className="book-spine"
      data-subject={SPINE_COLOURS[post.category]}
      style={{
        '--spine-height': `${SPINE_HEIGHTS[index % SPINE_HEIGHTS.length]}%`,
        '--spine-minutes': readingMinutes(post.readingTime),
      } as React.CSSProperties}
      title={post.title}
      tabIndex={-1}
      aria-hidden="true"
    >
      <span>{post.title}</span>
    </Link>
  ))
}

export function YearOfPosts({ year, children }: { year: string; children: ReactNode }) {
  return (
    <section className="blog-year" aria-labelledby={`articles-${year}`}>
      <h2 id={`articles-${year}`}>{year}</h2>
      <div>{children}</div>
    </section>
  )
}
