import { TensionBalance } from '@/components/tension-balance/tension-balance'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import type { SiteLocale } from '@/lib/locale'
import { sectionMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/site'
import { PAYMENT_STORY } from './about-copy'
import { AboutHero } from './about-hero'
import { Background, Biography, Contact, Skills } from './about-sections'
import { CareerRoute } from './career-route'
import '../ink-page.css'
import '../sky-page.css'
import './about.css'

export function generateMetadata() {
  return sectionMetadata(
    'en',
    '/about',
    'About',
    'Sudi M. David explores the systems behind everyday life through software, philosophy, writing and 3D design from Lubumbashi.',
  )
}

export default async function AboutPage({ locale = 'en' }: { locale?: SiteLocale } = {}) {
  const settings = await getSettings()
  const location = locale === 'fr' ? settings.location.replace(/DR Congo|DRC/, 'RDC') : settings.location

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />
      <main className="flex-1">
        <AboutHero
          locale={locale}
          name={settings.displayName}
          location={location}
          portraitSrc={settings.portrait || settings.avatar}
        />
        <TensionBalance {...PAYMENT_STORY[locale]} statement />
        <Biography locale={locale} />
        <CareerRoute locale={locale} />
        <Skills locale={locale} />
        <Background locale={locale} />
        <Contact locale={locale} settings={settings} />
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}
