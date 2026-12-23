import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Mail } from 'lucide-react'
import { LocationBadge } from '@/components/location-badge'
import { PortraitRelief } from '@/components/portrait-relief'
import portraitReliefManifest from '@/components/portrait-relief-manifest.json'
import { localePath, type SiteLocale } from '@/lib/locale'
import './about-hero.css'

const PORTRAIT_CUTOUT = '/images/sudi-cutout.webp'

const INTRO = {
  en: {
    role: 'Systems builder for the AI era',
    bio: 'I build software for banks, schools and agricultural businesses. I also help teams deploy and run it in the cloud.',
    available: 'Available for work',
    contact: 'Get in touch',
    work: 'View my work',
  },
  fr: {
    role: 'Concepteur de systèmes à l’ère de l’IA',
    bio: 'Je développe des logiciels pour les banques, les écoles et les entreprises agricoles. J’aide aussi les équipes à les déployer et à les exploiter dans le cloud.',
    available: 'Disponible pour de nouveaux projets',
    contact: 'Me contacter',
    work: 'Voir mes projets',
  },
}

type AboutHeroProps = {
  locale: SiteLocale
  name: string
  location: string
  portraitSrc: string
}

export function AboutHero({ locale, name, location, portraitSrc }: AboutHeroProps) {
  const copy = INTRO[locale]
  const hasRelief = portraitSrc === portraitReliefManifest.source
  const sizes = '(max-width: 767px) 224px, (min-width: 1120px) 380px, 34vw'

  return (
    <section className="about-portrait-studio ink-band" aria-labelledby="profile-name">
      <div className="about-shell about-hero">
        <div className="about-hero__copy">
          <p className="about-hero__path" aria-hidden="true">
            <span>~</span> / <span>{locale === 'fr' ? 'à-propos' : 'about'}</span>
          </p>
          <h1 id="profile-name">{name}</h1>
          <p className="about-hero__role">{copy.role}</p>
          <p className="about-hero__intro">{copy.bio}</p>
          <div className="about-hero__meta">
            <span className="about-hero__available">{copy.available}</span>
            <LocationBadge location={location} locale={locale} />
          </div>
          <div className="about-hero__actions">
            <a className="about-primary" href="#contact">
              <Mail size={17} aria-hidden="true" />
              {copy.contact}
            </a>
            <Link href={localePath(locale, '/work')} className="about-work-link">
              {copy.work}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="about-portrait-studio__opening">
          {hasRelief && <PortraitOrbits />}
          <div className="about-hero__portrait">
            {hasRelief ? (
              <PortraitRelief
                key={portraitSrc}
                src={portraitSrc}
                stillSrc={PORTRAIT_CUTOUT}
                alt={name}
                expectedSourceSha256={portraitReliefManifest.sourceSha256}
                locale={locale}
                sizes={sizes}
              />
            ) : (
              <Image src={portraitSrc} alt={name} fill sizes={sizes} className="about-hero__photo" loading="eager" />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/** A still echo of the small solar system on the homepage. */
function PortraitOrbits() {
  return (
    <svg className="about-orbits" viewBox="0 0 620 560" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1">
        <circle cx="310" cy="289" r="209" opacity=".26" />
        <circle cx="310" cy="289" r="265" opacity=".13" />
        <ellipse cx="310" cy="289" rx="324" ry="100" transform="rotate(-27 310 289)" opacity=".28" />
      </g>
      <g fill="currentColor">
        <circle cx="153" cy="151" r="4" />
        <circle cx="153" cy="151" r="9" opacity=".16" />
        <circle cx="520" cy="127" r="3" />
        <circle cx="564" cy="213" r="5" />
        <circle cx="564" cy="213" r="12" opacity=".14" />
        <circle cx="67" cy="395" r="3" />
      </g>
    </svg>
  )
}
