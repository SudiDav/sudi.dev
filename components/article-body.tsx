import { isValidElement } from 'react'
import { Markdown } from '@/lib/markdown'
import { isExternal } from '@/components/outbound-link'
import { CodeBlock } from '@/components/code-block/code-block'
import { NewsletterLink } from '@/components/newsletter-link'
import { validateArticleBody } from '@/lib/article-safety'
import type { SiteLocale } from '@/lib/locale'

function articleLink({ href = '', ...props }: React.ComponentProps<'a'>, locale: SiteLocale) {
  if (href === '#newsletter') return <NewsletterLink locale={locale}>{props.children}</NewsletterLink>
  const newTab = isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return <a href={href} className="text-accent underline underline-offset-2" {...newTab} {...props} />
}

function ArticleCode({ children, locale }: React.ComponentProps<'pre'> & { locale: SiteLocale }) {
  const code = children as React.ReactElement<{ className?: string; children?: string }>
  const language = code?.props?.className?.replace('language-', '') ?? ''
  return <CodeBlock source={String(code?.props?.children ?? '').replace(/\n$/, '')} language={language} locale={locale} />
}

/**
 * Design: "Article Body" — COLUMN, padding [48,360], gap 28. Paragraphs are
 * Inter 17/1.8 in $text-secondary, H2s are Geist 28/700 in $text-primary, and
 * the blockquote is italic with a 3px left border in $accent.
 */
export function createMdxComponents(locale: SiteLocale = 'en') {
  return {
    h2: (props: React.ComponentProps<'h2'>) => (
      <h2 className="font-display text-[28px] font-bold text-text-primary" {...props} />
    ),
    h3: (props: React.ComponentProps<'h3'>) => (
      <h3 className="font-display text-[22px] font-semibold text-text-primary" {...props} />
    ),
    p: (props: React.ComponentProps<'p'>) => (
      <p
        className={`text-[17px] leading-[1.8] text-text-secondary ${isValidElement(props.children) && props.children.type === 'strong' ? 'article-pull-quote' : ''}`}
        {...props}
      />
    ),
    blockquote: (props: React.ComponentProps<'blockquote'>) => (
      <blockquote
        className="border-l-[3px] border-accent pl-5 text-[17px] leading-[1.8] text-text-secondary italic"
        {...props}
      />
    ),
    ul: (props: React.ComponentProps<'ul'>) => (
      <ul className="list-disc pl-6 text-[17px] leading-[1.8] text-text-secondary" {...props} />
    ),
    a: (props: React.ComponentProps<'a'>) => articleLink(props, locale),
    pre: (props: React.ComponentProps<'pre'>) => <ArticleCode locale={locale} {...props} />,
    code: (props: React.ComponentProps<'code'>) => <code className="font-mono" {...props} />,
  }
}

export const mdxComponents = createMdxComponents()

export function ArticleBody({ body, locale = 'en' }: { body: string; locale?: SiteLocale }) {
  validateArticleBody(body)
  return <Markdown source={body} components={createMdxComponents(locale)} />
}
