import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { CallRequestButton } from '@/components/call-request-button'
import { OutboundLink } from '@/components/outbound-link'
import { PLANETS } from '@/components/universe/planets'
import type { Project } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import { getBookingUrl, type SiteSettings } from '@/lib/site'
import { IMPROVED_SYSTEMS, JOURNEY_COPY, NEW_SOFTWARE } from './journey-copy'
import { LubumbashiClock } from './lubumbashi-clock'

type SceneProps = { locale: SiteLocale; settings: SiteSettings }

function CallAction({ locale, settings }: SceneProps) {
  const copy = JOURNEY_COPY[locale]
  const bookingUrl = getBookingUrl(settings, locale)
  if (!bookingUrl) return <CallRequestButton locale={locale} className="sky-button" contact={settings.email} />
  return (
    <>
      <OutboundLink id="contact" href={bookingUrl} className="sky-button">
        <CalendarDays size={17} aria-hidden="true" />
        {copy.book}
      </OutboundLink>
      <a href={`mailto:${settings.email}?subject=${encodeURIComponent(copy.callSubject)}`} className="sky-link">
        {settings.email}
      </a>
    </>
  )
}

function OpeningWords({ locale, settings }: SceneProps) {
  const copy = JOURNEY_COPY[locale]
  return (
    <div className="journey-words" data-words data-shown-at="0">
      <p className="journey-prompt" aria-hidden="true">~$ <span>whoami</span></p>
      <h1 id="home-name">{settings.displayName}</h1>
      <p className="journey-role">{copy.role}</p>
      <p className="journey-invitation">{copy.invitation}</p>
      <p className="journey-facts">
        <span className="journey-available">{copy.available}</span>
        <span>{settings.location}<LubumbashiClock locale={locale} /></span>
      </p>
      <div className="journey-actions">
        <CallAction locale={locale} settings={settings} />
        <Link href={localePath(locale, '/work')} className="sky-link">
          {copy.work}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function StillUniverse({ locale }: { locale: SiteLocale }) {
  const alt = JOURNEY_COPY[locale].pictureOfUniverse
  return (
    <div className="journey-picture">
      {(['night', 'day'] as const).map((sky) => (
        <Image
          key={sky}
          src={`/images/universe-${sky}.webp`}
          alt={alt}
          width={1200}
          height={1000}
          sizes="(max-width: 704px) 90vw, 544px"
          className={`journey-picture-${sky}`}
        />
      ))}
    </div>
  )
}

function OpeningSymbol() {
  return (
    <div className="journey-disc" aria-hidden="true">
      <svg viewBox="-1 -1 2 2">
        <circle r="1" fill="#e8eef8" />
        <path fill="#0b1422" d="M0-1A1 1 0 0 0 0 1A.5.5 0 0 0 0 0A.5.5 0 0 1 0-1" />
        <circle className="journey-seed" cy="-.5" r=".125" fill="#0b1422" />
        <circle className="journey-seed" cy=".5" r=".125" fill="#e8eef8" />
      </svg>
    </div>
  )
}

type SideProps = {
  kind: 'improve' | 'build'
  lines: typeof NEW_SOFTWARE
  projects: Project[]
  locale: SiteLocale
}

function Side({ kind, lines, projects, locale }: SideProps) {
  const entries = lines.flatMap((line) => {
    const project = projects.find(({ slug }) => slug === line.slug)
    return project ? [{ slug: line.slug, name: project.title.split(' — ')[0], result: line[locale] }] : []
  })
  return (
    <section className={`journey-side journey-side--${kind}`}>
      <h2>{JOURNEY_COPY[locale][kind]}</h2>
      <ul>
        {entries.map(({ slug, name, result }) => (
          <li key={slug}>
            <Link href={localePath(locale, `/work/${slug}`)}>
              <strong>{name}</strong>
              <span>{result}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function OpeningScene({ locale, settings, projects }: SceneProps & { projects: Project[] }) {
  return (
    <section className="journey-stage journey-opening ink-band" data-stage="opening" aria-labelledby="home-name">
      <div className="journey-pin">
        <div className="sky-shell journey-intro">
          <OpeningWords locale={locale} settings={settings} />
          <StillUniverse locale={locale} />
        </div>
        <div className="journey-names" data-shown-at="0">
          {PLANETS.map(({ id, name }, index) => (
            <button key={id} type="button" data-planet={id} data-visit={index + 1}>{name[locale]}</button>
          ))}
        </div>
        <OpeningSymbol />
        <div className="journey-split" data-shown-at="0.92">
          <Side kind="improve" lines={IMPROVED_SYSTEMS} projects={projects} locale={locale} />
          <Side kind="build" lines={NEW_SOFTWARE} projects={projects} locale={locale} />
        </div>
      </div>
    </section>
  )
}
