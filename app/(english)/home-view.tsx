import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import {
  GithubIcon,
  TwitterIcon,
  LinkedinIcon,
  InstagramIcon,
} from '@/components/brand-icons'
import { OutboundLink } from '@/components/outbound-link'
import { CallRequestButton } from '@/components/call-request-button'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FeaturedProjects } from '@/components/featured-projects/featured-projects'
import { ArticleItem } from '@/components/article-item'
import { PortfolioWorld } from '@/components/world/portfolio-world'
import { PhilosophicalIdentity } from '@/components/philosophical-identity'
import { PortraitRelief } from '@/components/portrait-relief'
import { PortraitPuzzle } from '@/components/portrait-puzzle'
import portraitReliefManifest from '@/components/portrait-relief-manifest.json'
import { getPublishedPosts, getProjects } from '@/lib/content'
import { getBookingUrl, getLocalizedSiteSettings, socialUrl } from '@/lib/site'
import { localePath, type SiteLocale } from '@/lib/locale'
import './ink-page.css'
import './home-room.css'
import './home-profile.css'

const TECH_STACK = ['C#', '.NET', 'TypeScript', 'React', 'NestJS', 'Vue', 'PostgreSQL', 'Docker', 'RabbitMQ']

export async function HomeView({ locale }: { locale: SiteLocale }) {
  const french = locale === 'fr'
  const [posts, projects, settings] = await Promise.all([
    getPublishedPosts(locale),
    getProjects(locale),
    getLocalizedSiteSettings(locale),
  ])
  const socials = (
    [
      { kind: 'github' as const, label: 'GitHub', Icon: GithubIcon },
      { kind: 'twitter' as const, label: 'X', Icon: TwitterIcon },
      { kind: 'linkedin' as const, label: 'LinkedIn', Icon: LinkedinIcon },
      { kind: 'instagram' as const, label: 'Instagram', Icon: InstagramIcon },
    ] as const
  ).filter(({ kind }) => Boolean(settings.social[kind]))
  const latestPosts = posts.slice(0, 4)
  const bookingUrl = getBookingUrl(settings, locale)
  const subject = french ? 'Appel de 30 minutes pour mon projet' : 'Free 30-minute project call'
  const mail = `mailto:${settings.email}?subject=${encodeURIComponent(subject)}`

  return (
    <div className="home-portfolio-page ink-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />

      <main className="flex-1">
        <section className="ink-band" aria-labelledby="home-name">
          <div className="home-shell home-world-hero">
            <div className="home-world-intro">
              <PhilosophicalIdentity name={settings.displayName} locale={locale} />
              <p className="home-invitation">
                {french ? 'J’aide les équipes à créer de nouveaux logiciels et à améliorer les systèmes qu’elles utilisent déjà.' : 'I help teams build new software and improve the systems they already use.'}
              </p>
              <div className="home-meta">
                <span className="home-availability">{french ? 'Disponible pour de nouveaux projets' : 'Available for work'}</span>
                <span><MapPin size={15} aria-hidden="true" />{settings.location}</span>
              </div>
              <div className="home-actions">
                {bookingUrl ? (
                  <OutboundLink id="contact" href={bookingUrl} className="home-world-contact">
                    <CalendarDays size={17} aria-hidden="true" />
                    {french ? 'Réserver un appel gratuit de 30 minutes' : 'Book a free 30-minute call'}
                  </OutboundLink>
                ) : (
                  <CallRequestButton locale={locale} className="home-world-contact" contact={settings.email} />
                )}
                <Link href={localePath(locale, '/work')} className="home-world-work-link">
                  {french ? 'Voir mes projets' : 'View my work'}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {bookingUrl && <a href={mail} className="home-email">{settings.email}</a>}
              </div>
            </div>
            <PortfolioWorld locale={locale} />
          </div>
        </section>

        <FeaturedProjects projects={projects.slice(0, 3)} locale={locale} />

        <div id="portfolio" className="home-shell">
          <aside aria-label={french ? 'Profil' : 'Profile'} className="home-profile">
            <PortraitPuzzle src={settings.avatar} name={settings.displayName} locale={locale}>
              {settings.avatar === portraitReliefManifest.source ? (
                <PortraitRelief
                  src={settings.avatar}
                  alt={settings.displayName}
                  locale={locale}
                  expectedSourceSha256={portraitReliefManifest.sourceSha256}
                  sizes="272px"
                  priority={false}
                />
              ) : (
                <Image
                  src={settings.avatar}
                  alt={settings.displayName}
                  fill
                  sizes="272px"
                  className="home-profile__photo"
                />
              )}
            </PortraitPuzzle>

            <div className="home-profile__details">
              <h2>{french ? 'À propos de moi' : 'About me'}</h2>
              <p>{settings.bio}</p>
              <Link className="home-profile__link" href={localePath(locale, '/about')}>
                {french ? 'Mon parcours' : 'More about me'}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <div className="home-profile__stack">
                <h3>{french ? 'Technologies' : 'Tech stack'}</h3>
                <ul>{TECH_STACK.map(tech => <li key={tech}>{tech}</li>)}</ul>
              </div>

              {socials.length > 0 && (
                <div className="home-profile__socials">
                  {socials.map(({ kind, label, Icon }) => (
                    <OutboundLink
                      key={label}
                      href={socialUrl(kind, settings.social[kind] ?? '')}
                      aria-label={label}
                      className="home-profile__social"
                    >
                      <Icon size={16} />
                    </OutboundLink>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <section className="home-writing" aria-labelledby="latest-writing">
            <div className="home-section-heading">
              <h2 id="latest-writing">{french ? 'Derniers articles' : 'Latest articles'}</h2>
              <Link href={localePath(locale, '/blog')}>
                {french ? 'Tous les articles' : 'All articles'}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {latestPosts.map(post => (
              <ArticleItem key={post.slug} post={{ ...post, ...post.home }} locale={locale} />
            ))}
          </section>
        </div>
      </main>

      <SiteFooter locale={locale} />
    </div>
  )
}
