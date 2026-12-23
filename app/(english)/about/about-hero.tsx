import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Mail } from 'lucide-react'
import { LocationBadge } from '@/components/location-badge'
import { localePath, type SiteLocale } from '@/lib/locale'

const DRAWN_PORTRAIT = { photo: '/images/sudi.jpeg', cutout: '/images/sudi-cutout.webp' }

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
  const french = locale === 'fr'
  return (
    <section className="about-intro ink-band" aria-labelledby="profile-name">
      <div className="sky-shell about-hero">
        <div className="about-hero-text">
          <nav className="sky-path" aria-label={french ? 'Fil d’Ariane' : 'Breadcrumb'}>
            <Link href={localePath(locale, '/')} aria-label={french ? 'Accueil' : 'Home'}>~</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{french ? 'à-propos' : 'about'}</span>
          </nav>
          <h1 id="profile-name">{name}</h1>
          <p className="about-role">{copy.role}</p>
          <p className="about-summary">{copy.bio}</p>
          <div className="about-facts">
            <span className="about-available">{copy.available}</span>
            <LocationBadge location={location} locale={locale} />
          </div>
          <div className="about-actions">
            <a className="sky-button" href="#contact"><Mail size={17} aria-hidden="true" />{copy.contact}</a>
            <Link href={localePath(locale, '/work')} className="sky-link">{copy.work}<ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <Portrait src={portraitSrc} name={name} />
      </div>
    </section>
  )
}

function Portrait({ src, name }: { src: string; name: string }) {
  const sizes = '(max-width: 704px) 240px, 432px'
  if (src !== DRAWN_PORTRAIT.photo) {
    return <Image src={src} alt={name} width={432} height={576} sizes={sizes} className="about-photo" loading="eager" />
  }
  return (
    <div className="about-portrait">
      <PortraitOrbits />
      <Image src={DRAWN_PORTRAIT.cutout} alt={name} width={1152} height={1152} sizes={sizes} loading="eager" />
    </div>
  )
}

function PortraitOrbits() {
  return (
    <svg viewBox="0 0 600 560" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <ellipse cx="300" cy="250" rx="285" ry="118" transform="rotate(-16 300 250)" opacity=".5" />
        <ellipse cx="300" cy="250" rx="235" ry="190" opacity=".3" />
        <ellipse cx="300" cy="250" rx="280" ry="96" transform="rotate(22 300 250)" opacity=".28" />
      </g>
      <circle cx="42" cy="318" r="9" fill="#e9c46a" />
      <circle cx="547" cy="168" r="11" fill="#b58be0" />
      <circle cx="530" cy="352" r="7" fill="#7fd1c7" />
      <circle cx="92" cy="122" r="7" fill="#e58aa8" />
    </svg>
  )
}
