import type { Metadata } from 'next'
import { SiteDocument } from '@/app/site-document'
import { buildSiteMetadata } from '@/lib/seo'
import { getLocalizedSiteSettings } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  return buildSiteMetadata(await getLocalizedSiteSettings('fr'), 'fr')
}

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="fr">{children}</SiteDocument>
}
