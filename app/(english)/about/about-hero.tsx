import Image from 'next/image'
import { LocationBadge } from '@/components/location-badge'
import { PortraitRelief } from '@/components/portrait-relief'
import portraitReliefManifest from '@/components/portrait-relief-manifest.json'
import type { SiteLocale } from '@/lib/locale'
import './about-hero.css'

/** Transparent cut-out of the relief's source portrait, made with Vision person segmentation. */
const PORTRAIT_CUTOUT = '/images/sudi-cutout.webp'

type AboutHeroCopy = {
  portrait: string
  about: string
  tagline: string
  intro: string
  available: string
}

type AboutHeroProps = {
  copy: AboutHeroCopy
  locale: SiteLocale
  /** Breadcrumb segment, as on the Work and Blog intros. */
  segment: string
  name: string
  location: string
  portraitSrc: string
}

export function AboutHero({ copy, locale, segment, name, location, portraitSrc }: AboutHeroProps) {
  return (
    <section className="about-portrait-studio ink-band" aria-label={copy.portrait}>
      <div className="about-hero__copy">
        <p className="about-hero__path">
          <span aria-hidden="true">~</span>
          <span aria-hidden="true">/</span>
          <span className="about-hero__segment">{segment}</span>
        </p>
        <h1 className="about-hero__title">{copy.about}</h1>
        <h2 className="about-hero__tagline">{copy.tagline}</h2>
        <p className="about-hero__intro">{copy.intro}</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="about-hero__available">{copy.available}</span>
          <LocationBadge location={location} locale={locale} />
        </div>
      </div>

      <figure className="about-hero__portrait">
        <div className="about-portrait-studio__opening">
          <AboutPortrait src={portraitSrc} name={name} locale={locale} />
        </div>
        <figcaption className="about-hero__caption" aria-hidden="true">
          <span className="about-hero__tag">&lt;</span>
          {name}
          <span className="about-hero__tag"> /&gt;</span>
        </figcaption>
      </figure>
    </section>
  )
}

function AboutPortrait({ src, name, locale }: { src: string; name: string; locale: SiteLocale }) {
  const sizes = '(max-width: 899px) min(82vw, 360px), 380px'
  if (src !== portraitReliefManifest.source) {
    return <Image src={src} alt={name} fill sizes={sizes} className="about-hero__photo" priority />
  }
  return (
    <PortraitRelief
      key={src}
      src={src}
      stillSrc={PORTRAIT_CUTOUT}
      alt={name}
      expectedSourceSha256={portraitReliefManifest.sourceSha256}
      locale={locale}
      sizes={sizes}
    />
  )
}
