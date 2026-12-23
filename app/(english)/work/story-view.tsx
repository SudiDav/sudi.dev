import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CallRequestButton } from '@/components/call-request-button'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TensionBalance } from '@/components/tension-balance/tension-balance'
import { getProjects } from '@/lib/content'
import { localePath, type SiteLocale } from '@/lib/locale'
import { sectionMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/site'
import { NextStory, StoryBody, StoryFacts, StoryHeader } from './story-sections'
import '../ink-page.css'
import '../sky-page.css'
import './project-story.css'

async function findStory(slug: string, locale: SiteLocale) {
  const [projects, otherLanguageProjects] = await Promise.all([
    getProjects(locale),
    getProjects(locale === 'fr' ? 'en' : 'fr'),
  ])
  const index = projects.findIndex((project) => project.slug === slug)
  if (index === -1) return null

  return {
    project: projects[index],
    next: projects.length > 1 ? projects[(index + 1) % projects.length] : undefined,
    translated: otherLanguageProjects.some((project) => project.slug === slug),
  }
}

export async function storyMetadata(slug: string, locale: SiteLocale): Promise<Metadata> {
  const story = await findStory(slug, locale)
  if (!story) return {}

  const { project, translated } = story
  const path = `/work/${slug}`
  const metadata = await sectionMetadata(locale, path, project.title, project.shortDescription ?? project.description)
  if (translated) return metadata
  return {
    ...metadata,
    alternates: { canonical: localePath(locale, path) },
    openGraph: { ...metadata.openGraph, alternateLocale: undefined },
  }
}

export async function ProjectStoryView({ slug, locale }: { slug: string; locale: SiteLocale }) {
  const [story, settings] = await Promise.all([findStory(slug, locale), getSettings()])
  if (!story) notFound()

  const french = locale === 'fr'
  const { project, next, translated } = story

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} languagePath={translated ? undefined : '/work'} />

      <main className="flex-1">
        <article>
          <StoryHeader project={project} locale={locale} />
          {project.tension && project.balance && (
            <TensionBalance
              tensionLabel={french ? 'La tension' : 'The tension'}
              tension={project.tension}
              balanceLabel={french ? 'L’équilibre' : 'The balance'}
              balance={project.balance}
            />
          )}
          <div className="sky-shell story-columns">
            <StoryFacts project={project} locale={locale} />
            <StoryBody source={project.body} />
          </div>
        </article>

        {next && <NextStory project={next} locale={locale} />}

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
            <CallRequestButton locale={locale} className="sky-button" contact={settings.email} />
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  )
}
