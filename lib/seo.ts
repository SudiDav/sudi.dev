import type { Metadata } from 'next'
import { languageAlternates, localePath, type SiteLocale } from './locale'
import { getSettings, SITE_URL, type SiteSettings } from './site'

/** Next replaces the entire social object when a page overrides the layout. */
function pageMetadata(
  settings: SiteSettings,
  locale: SiteLocale,
  path: string,
  title: string,
  description: string,
): Metadata {
  const { displayName, social } = settings
  const canonical = localePath(locale, path)
  const cardTitle = path === '/' ? title : `${title} | ${displayName}`
  const image = {
    url: `/images/social/sudi-${locale}.jpg`,
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: locale === 'fr'
      ? 'Portrait de Sudi M. David — Ingénieur logiciel, DevOps et cloud à Lubumbashi, RDC'
      : 'Portrait of Sudi M. David — Software Engineer, DevOps & Cloud in Lubumbashi, DRC',
  }

  return {
    title,
    description,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      type: 'website',
      locale: locale === 'fr' ? 'fr_CD' : 'en_US',
      alternateLocale: locale === 'fr' ? 'en_US' : 'fr_CD',
      url: canonical,
      siteName: displayName,
      title: cardTitle,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: cardTitle,
      description,
      creator: social.twitter.startsWith('@') ? social.twitter : `@${social.twitter}`,
      images: [image],
    },
  }
}

export async function sectionMetadata(
  locale: SiteLocale,
  path: string,
  title: string,
  description: string,
): Promise<Metadata> {
  return pageMetadata(await getSettings(), locale, path, title, description)
}

export function buildSiteMetadata(settings: SiteSettings, locale: SiteLocale = 'en'): Metadata {
  const { displayName, seo } = settings
  return {
    ...pageMetadata(settings, locale, '/', seo.title, seo.description),
    metadataBase: new URL(SITE_URL),
    title: {
      default: seo.title,
      template: `%s | ${displayName}`,
    },
    keywords: [
      'Sudi M. David',
      'Sudi David',
      'cloud engineer',
      'DevOps engineer',
      'software engineer',
      'fintech',
      'DRC developer',
    ],
    authors: [{ name: displayName, url: SITE_URL }],
    creator: displayName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  }
}
