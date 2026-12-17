import type { Metadata } from 'next'
import { getSettings } from '@/lib/site'
import { buildSiteMetadata } from '@/lib/seo'
import { SiteDocument } from '@/app/site-document'

export async function generateMetadata(): Promise<Metadata> {
  return buildSiteMetadata(await getSettings())
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>
}
