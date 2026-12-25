import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { WorkProjectCard } from '@/components/work-project-card'
import type { Post, Project } from '@/lib/content.types'
import { formatPostDate } from '@/lib/format'
import { localePath, type SiteLocale } from '@/lib/locale'
import { DRAWN_PORTRAIT } from '@/lib/portrait'
import type { SiteSettings } from '@/lib/site'
import './home-ground.css'

const TECH_STACK = ['C#', '.NET', 'TypeScript', 'React', 'NestJS', 'Vue', 'PostgreSQL', 'Docker', 'RabbitMQ']

const LABELS = {
  en: {
    work: 'Selected work',
    allWork: 'View all projects',
    profile: 'Profile',
    about: 'About me',
    moreAbout: 'More about me',
    stack: 'Tech stack',
    articles: 'Latest articles',
    allArticles: 'All articles',
  },
  fr: {
    work: 'Projets sélectionnés',
    allWork: 'Tous les projets',
    profile: 'Profil',
    about: 'À propos de moi',
    moreAbout: 'Mon parcours',
    stack: 'Technologies',
    articles: 'Derniers articles',
    allArticles: 'Tous les articles',
  },
}

type HeadingProps = { id: string; title: string; href: string; link: string }

function HomeHeading({ id, title, href, link }: HeadingProps) {
  return (
    <div className="home-heading">
      <h2 id={id}>{title}</h2>
      <Link href={href} className="sky-link">{link}<ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  )
}

export function SelectedWork({ projects, locale }: { projects: Project[]; locale: SiteLocale }) {
  const labels = LABELS[locale]
  return (
    <section className="sky-shell home-work" aria-labelledby="featured-projects">
      <HomeHeading id="featured-projects" title={labels.work} href={localePath(locale, '/work')} link={labels.allWork} />
      <div className="home-work-grid">
        {projects.map((project) => <WorkProjectCard key={project.slug} project={project} locale={locale} heading="h3" />)}
      </div>
    </section>
  )
}

function PortraitStudio({ avatar, name }: { avatar: string; name: string }) {
  const isDrawn = avatar === DRAWN_PORTRAIT.photo
  return (
    <div className="home-studio ink-band">
      <Image
        src={isDrawn ? DRAWN_PORTRAIT.cutout : avatar}
        alt={name}
        fill
        sizes="(max-width: 704px) 304px, 380px"
        className={isDrawn ? 'home-portrait' : 'home-photo'}
        style={{ objectFit: isDrawn ? 'contain' : 'cover' }}
      />
    </div>
  )
}

export function ProfileCard({ settings, locale }: { settings: SiteSettings; locale: SiteLocale }) {
  const labels = LABELS[locale]
  return (
    <aside aria-label={labels.profile} className="home-profile">
      <PortraitStudio avatar={settings.avatar} name={settings.displayName} />
      <div>
        <h2>{labels.about}</h2>
        <p>{settings.bio}</p>
        <Link className="sky-link" href={localePath(locale, '/about')}>
          {labels.moreAbout}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <h3>{labels.stack}</h3>
        <p>{TECH_STACK.join(' · ')}</p>
      </div>
    </aside>
  )
}

export function LatestArticles({ posts, locale }: { posts: Post[]; locale: SiteLocale }) {
  const labels = LABELS[locale]
  return (
    <section aria-labelledby="latest-writing">
      <HomeHeading id="latest-writing" title={labels.articles} href={localePath(locale, '/blog')} link={labels.allArticles} />
      {posts.map((post) => (
        <Link key={post.slug} href={localePath(locale, `/blog/${post.slug}`)} className="home-article">
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <small>{formatPostDate(post.date, locale)} · {post.readingTime}</small>
        </Link>
      ))}
    </section>
  )
}
