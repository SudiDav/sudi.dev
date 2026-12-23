import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { CallRequestButton } from '@/components/call-request-button'
import { isExternal, OutboundLink } from '@/components/outbound-link'
import { ProjectArtwork } from '@/components/project-artwork/project-artwork'
import { ProjectFolio } from '@/components/project-folio'
import { validateArticleBody } from '@/lib/article-safety'
import type { Project } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import { Markdown } from '@/lib/markdown'
import { projectCategoryLabel } from '@/lib/project-labels'

type StoryProps = { project: Project; locale: SiteLocale }

const TITLE_SEPARATOR = ' — '

const BODY_COMPONENTS = {
  a: ({ href = '', children }: React.ComponentProps<'a'>) =>
    isExternal(href) ? <OutboundLink href={href}>{children}</OutboundLink> : <Link href={href}>{children}</Link>,
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function StoryTitle({ title }: { title: string }) {
  const [name, ...rest] = title.split(TITLE_SEPARATOR)
  const subtitle = rest.join(TITLE_SEPARATOR)
  return (
    <h1>
      {name}
      {subtitle && <> <span>{capitalise(subtitle)}</span></>}
    </h1>
  )
}

function ProjectLink({ href, label, locale }: { href: string; label: string; locale: SiteLocale }) {
  return (
    <OutboundLink href={href} className="sky-link">
      {label}
      <span className="sr-only">{locale === 'fr' ? ' (s’ouvre dans un nouvel onglet)' : ' (opens in a new tab)'}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </OutboundLink>
  )
}

function ProjectLinks({ project, locale }: StoryProps) {
  const french = locale === 'fr'
  const { live, github } = project.links
  if (!live && !github) return null
  return (
    <div className="story-links">
      {live && <ProjectLink href={live} label={french ? 'Voir le projet' : 'View project'} locale={locale} />}
      {github && <ProjectLink href={github} label={french ? 'Code source' : 'Source'} locale={locale} />}
    </div>
  )
}

export function StoryHeader({ project, locale }: StoryProps) {
  const french = locale === 'fr'
  return (
    <header className="ink-band">
      <div className="sky-shell story-hero">
        <div>
          <nav className="sky-path" aria-label={french ? 'Fil d’Ariane' : 'Breadcrumb'}>
            <Link href={localePath(locale, '/')} aria-label={french ? 'Accueil' : 'Home'}>~</Link>
            <span aria-hidden="true">/</span>
            <Link href={localePath(locale, '/work')}>{french ? 'projets' : 'work'}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{project.slug}</span>
          </nav>
          <StoryTitle title={project.title} />
          <p className="story-summary">{project.shortDescription ?? project.description}</p>
          <ProjectLinks project={project} locale={locale} />
        </div>
        <div className="story-hero-artwork">
          <ProjectFolio
            src={project.cover || undefined}
            alt=""
            title={project.title}
            presentation={project.coverPresentation}
            logo={project.logo}
            sizes="(min-width: 1344px) 660px, (min-width: 704px) 52vw, 100vw"
            loading="eager"
          />
        </div>
      </div>
    </header>
  )
}

export function StoryFacts({ project, locale }: StoryProps) {
  const french = locale === 'fr'
  return (
    <dl className="story-facts">
      <div>
        <dt>{french ? 'Année' : 'Year'}</dt>
        <dd>{project.year}</dd>
      </div>
      <div>
        <dt>{french ? 'Domaine' : 'Field'}</dt>
        <dd>{projectCategoryLabel(project.category, locale)}</dd>
      </div>
      {project.tech.length > 0 && (
        <div className="story-facts-tools">
          <dt>{french ? 'Technologies' : 'Built with'}</dt>
          <dd>
            <ul>{project.tech.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          </dd>
        </div>
      )}
    </dl>
  )
}

export function StoryBody({ project }: { project: Project }) {
  if (!project.body.trim()) return <div className="story-prose"><p>{project.description}</p></div>
  validateArticleBody(project.body)
  return <div className="story-prose"><Markdown source={project.body} components={BODY_COMPONENTS} /></div>
}

export function StoryCall({ locale, contact }: { locale: SiteLocale; contact: string }) {
  const french = locale === 'fr'
  return (
    <section className="ink-band" aria-labelledby="story-call">
      <div className="sky-shell story-call">
        <div>
          <h2 id="story-call">{french ? 'Envie de travailler ensemble ?' : 'Interested in working together?'}</h2>
          <p>
            {french
              ? 'Parlez-moi de votre projet et des défis que rencontre votre équipe.'
              : 'Tell me what you’re building and where your team could use a hand.'}
          </p>
        </div>
        <CallRequestButton locale={locale} className="sky-button" contact={contact} />
      </div>
    </section>
  )
}

export function NextStory({ project, locale }: StoryProps) {
  const french = locale === 'fr'
  return (
    <aside className="story-next" aria-labelledby="next-story">
      <Link href={localePath(locale, `/work/${project.slug}`)} className="sky-shell">
        <div>
          <p className="story-next-label">{french ? 'Histoire suivante' : 'Next story'}</p>
          <h2 id="next-story">{project.title}</h2>
          <p>{project.tension ?? project.shortDescription ?? project.description}</p>
          <span className="sky-link">
            {french ? 'Lire l’histoire' : 'Read the story'}
            <ArrowRight size={17} aria-hidden="true" />
          </span>
        </div>
        <ProjectArtwork project={project} sizes="(min-width: 704px) 384px, 100vw" />
      </Link>
    </aside>
  )
}
