import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleComments } from '@/components/article-comments'
import { NewsletterForm } from '@/components/newsletter-form'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getPublishedPost, getPublishedPosts } from '@/lib/content'
import type { Post } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import { getLocalizedSiteSettings, getSettings } from '@/lib/site'
import { ArticleCover, ArticleHeader, ArticleRail, ArticleText, NextArticle } from './article-sections'
import '../../ink-page.css'
import '../../sky-page.css'
import './article.css'

function postAfter(current: Post, posts: Post[]): Post | undefined {
  const next = posts[(posts.findIndex((post) => post.slug === current.slug) + 1) % posts.length]
  return next?.slug === current.slug ? undefined : next
}

export async function ArticleView({ slug, locale }: { slug: string; locale: SiteLocale }) {
  const french = locale === 'fr'
  const post = await getPublishedPost(slug, locale)
  if (!post) notFound()

  const [posts, settings, hasFrenchPair] = await Promise.all([
    getPublishedPosts(locale),
    french ? getLocalizedSiteSettings('fr') : getSettings(),
    french ? true : getPublishedPost(post.slug, 'fr').then(Boolean),
  ])
  const next = postAfter(post, posts)

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} languagePath={hasFrenchPair ? undefined : '/blog'} />
      <main className="flex-1">
        <article>
          <ArticleHeader post={post} locale={locale} author={settings.displayName} portrait={settings.avatar} />
          <ArticleCover post={post} />
          <div className="sky-shell article-columns">
            <ArticleRail post={post} locale={locale} />
            <ArticleText post={post} locale={locale} />
          </div>
        </article>
        <ArticleComments locale={locale} slug={post.slug} />
        {next && <NextArticle post={next} locale={locale} />}
        <NewsletterForm locale={locale} band />
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}

export function articleMetadata(post: Post, locale: SiteLocale, paired: boolean): Metadata {
  const path = `/blog/${post.slug}`
  const canonical = localePath(locale, path)
  const languageAlternates = paired ? { en: path, fr: localePath('fr', path) } : undefined
  const description = post.excerpt
  const otherLocale = locale === 'fr' ? 'en_US' : 'fr_CD'
  return {
    title: post.title,
    description,
    alternates: { canonical, languages: languageAlternates },
    openGraph: {
      type: 'article',
      url: canonical,
      title: post.title,
      description,
      locale: locale === 'fr' ? 'fr_CD' : 'en_US',
      alternateLocale: paired ? otherLocale : undefined,
      publishedTime: new Date(`${post.date}T00:00:00Z`).toISOString(),
      authors: ['https://sudi.dev'],
      tags: post.tags,
      images: [{ url: post.cover, alt: post.title }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description, images: [post.cover] },
  }
}
