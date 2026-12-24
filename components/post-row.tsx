import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/lib/content.types'
import { formatPostDate } from '@/lib/format'
import { localePath, type SiteLocale } from '@/lib/locale'
import { categoryLabel } from '@/lib/post-labels'
import './post-row.css'

export function PostRow({ post, locale }: { post: Post; locale: SiteLocale }) {
  return (
    <article>
      <Link href={localePath(locale, `/blog/${post.slug}`)} className="post-row">
        <span className="post-row-cover">
          <Image src={post.cover} alt="" fill sizes="(max-width: 704px) 104px, 208px" />
        </span>
        <div>
          <h3>{post.title}</h3>
          <p className="post-row-excerpt">{post.excerpt}</p>
          <p className="post-row-meta">
            <span className="post-row-category">{categoryLabel(post.category, locale)}</span>
            {formatPostDate(post.date, locale)} · {post.readingTime}
          </p>
        </div>
      </Link>
    </article>
  )
}
