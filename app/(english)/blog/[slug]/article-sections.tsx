import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ArticleBody } from '@/components/article-body'
import type { Post } from '@/lib/content.types'
import { formatPostDate } from '@/lib/format'
import { localePath, type SiteLocale } from '@/lib/locale'
import { articleHeadings } from '@/lib/markdown'
import { categoryLabel, readingMinutes, tagLabel } from '@/lib/post-labels'
import { ReadingProgress } from './reading-progress'

type ArticleProps = { post: Post; locale: SiteLocale }

const TEXT_ID = 'article-text'
const BRANDED_BANNERS = '/images/blog/banners/'

export function ArticleHeader({ post, locale, author, portrait }: ArticleProps & { author: string; portrait: string }) {
  const french = locale === 'fr'
  return (
    <header className="ink-band">
      <div className="sky-shell article-header">
        <nav className="sky-path" aria-label={french ? 'Fil d’Ariane' : 'Breadcrumb'}>
          <Link href={localePath(locale, '/')} aria-label={french ? 'Accueil' : 'Home'}>~</Link>
          <span aria-hidden="true">/</span>
          <Link href={localePath(locale, '/blog')}>blog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{categoryLabel(post.category, locale).toLowerCase()}</span>
        </nav>
        <h1>{post.title}</h1>
        <p className="article-summary">{post.subtitle ?? post.excerpt}</p>
        <p className="article-byline">
          <Image src={portrait} alt="" width={40} height={40} />
          <span className="article-author">{author}</span>
          <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
          <span>{post.readingTime}</span>
        </p>
      </div>
    </header>
  )
}

export function ArticleCover({ post }: { post: Post }) {
  const shape = post.cover.startsWith(BRANDED_BANNERS) ? 'article-cover--banner' : 'article-cover--photo'
  return (
    <div className="sky-shell article-cover">
      <div className={shape}>
        <Image src={post.cover} alt={post.title} fill sizes="(min-width: 1344px) 1184px, 90vw" loading="eager" />
      </div>
    </div>
  )
}

export function ArticleRail({ post, locale }: ArticleProps) {
  const title = locale === 'fr' ? 'Dans cet article' : 'In this article'
  const headings = articleHeadings(post.body)
  return (
    <aside className="article-rail">
      <ReadingProgress minutes={readingMinutes(post.readingTime)} locale={locale} textId={TEXT_ID} />
      {headings.length > 1 && (
        <nav aria-label={title}>
          <h2>{title}</h2>
          <ol>
            {headings.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}
          </ol>
        </nav>
      )}
    </aside>
  )
}

export function ArticleText({ post, locale }: ArticleProps) {
  return (
    <div>
      <div id={TEXT_ID} className="article-text"><ArticleBody body={post.body} locale={locale} /></div>
      {post.tags && post.tags.length > 0 && (
        <ul className="article-tags">
          {post.tags.map((tag) => <li key={tag}>{tagLabel(tag, locale)}</li>)}
        </ul>
      )}
    </div>
  )
}

export function NextArticle({ post, locale }: ArticleProps) {
  const french = locale === 'fr'
  return (
    <aside className="sky-next" aria-labelledby="next-article-title">
      <Link href={localePath(locale, `/blog/${post.slug}`)} className="sky-shell">
        <div>
          <p className="sky-next-label">{french ? 'Article suivant' : 'Next article'}</p>
          <h2 id="next-article-title">{post.title}</h2>
          <p>{post.excerpt}</p>
          <span className="sky-link">
            {french ? 'Lire l’article' : 'Read the article'}
            <ArrowRight size={17} aria-hidden="true" />
          </span>
        </div>
        <span className="article-next-cover">
          <Image src={post.cover} alt="" fill sizes="(min-width: 704px) 384px, 100vw" />
        </span>
      </Link>
    </aside>
  )
}
