import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import {
  GithubIcon,
  TwitterIcon,
  LinkedinIcon,
  InstagramIcon,
} from '@/components/brand-icons'
import { OutboundLink } from '@/components/outbound-link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FeaturedProjects } from '@/components/featured-projects/featured-projects'
import { ArticleItem } from '@/components/article-item'
import { PortraitRelief } from '@/components/portrait-relief'
import { PortraitPuzzle } from '@/components/portrait-puzzle'
import portraitReliefManifest from '@/components/portrait-relief-manifest.json'
import { getPublishedPosts, getProjects } from '@/lib/content'
import { getLocalizedSiteSettings, socialUrl } from '@/lib/site'
import { localePath, type SiteLocale } from '@/lib/locale'
import { Journey } from './home-journey/journey'
import { OpeningScene } from './home-journey/opening-scene'
import { OrbitScene } from './home-journey/orbit-scene'
import './ink-page.css'
import './sky-page.css'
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

  return (
    <div className="home-page home-portfolio-page ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />

      <main className="flex-1">
        <Journey locale={locale}>
          <OpeningScene locale={locale} settings={settings} projects={projects} />
          <div className="journey-ground journey-ground--between">
            <FeaturedProjects projects={projects.slice(0, 3)} locale={locale} />
          </div>
          <OrbitScene locale={locale} name={settings.displayName} />
          <div className="journey-ground">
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
          </div>
        </Journey>
      </main>

      <SiteFooter locale={locale} />
    </div>
  )
}
