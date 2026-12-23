import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/lib/content.types'
import { formatPostDate } from '@/lib/format'
import { localePath, type SiteLocale } from '@/lib/locale'
import { categoryLabel } from '@/lib/post-labels'
import './featured-blog-card.css'

export function FeaturedBlogCard({ post, locale = 'en' }: { post: Post; locale?: SiteLocale }) {
  const french = locale === 'fr'
  return (
    <Link
      href={localePath(locale, `/blog/${post.slug}`)}
      className="featured-book"
      aria-label={french ? `Lire ${post.title}` : `Read ${post.title}`}
    >
      <Image src={post.cover} alt="" fill sizes="(max-width: 704px) 220px, 310px" loading="eager" />
      <span className="featured-book-copy">
        <span className="featured-book-category">{categoryLabel(post.category, locale)}</span>
        <span className="featured-book-title">{post.title}</span>
        <span>Sudi M. David</span>
      </span>
      <span className="sr-only">
        {post.title}. {post.excerpt} {french ? 'Publié le' : 'Published'} {formatPostDate(post.date, locale)} · {post.readingTime}.
      </span>
    </Link>
  )
}
