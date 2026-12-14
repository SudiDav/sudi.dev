import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProjectFolio } from '@/components/project-folio'
import type { Project } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import './featured-projects.css'

/** A quiet, image-led introduction to the first three projects on the Work page. */
export function FeaturedProjects({ projects, locale = 'en' }: { projects: Project[]; locale?: SiteLocale }) {
  const french = locale === 'fr'
  const categories: Record<string, string> = {
    Fintech: 'Fintech',
    Platforms: 'Plateformes',
    'Side Projects': 'Projets personnels',
  }

  return (
    <section className="featured-projects home-shell" aria-labelledby="featured-projects">
      <div className="home-section-heading">
        <h2 id="featured-projects">{french ? 'Projets sélectionnés' : 'Selected work'}</h2>
        <Link href={localePath(locale, '/work')}>
          {french ? 'Tous les projets' : 'View all projects'}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <ol className="featured-projects-list">
        {projects.map((project) => {
          const titleId = `featured-project-${project.slug}`
          const summaryId = `featured-project-summary-${project.slug}`
          const summary = project.shortDescription ?? project.description
          const category = french ? (categories[project.category] ?? project.category) : project.category

          return (
            <li key={project.slug} className="featured-project">
              <Link
                className="featured-project-link"
                href={localePath(locale, `/work#${project.slug}`)}
                aria-labelledby={titleId}
                aria-describedby={summaryId}
              >
                <div className="featured-project-artwork" data-project={project.slug}>
                  <ProjectFolio
                    src={project.cover || undefined}
                    alt=""
                    title={project.title}
                    presentation={project.coverPresentation}
                    logo={project.logo}
                    sizes="(min-width: 1440px) 398px, (min-width: 900px) 29vw, (min-width: 640px) 42vw, calc(100vw - 32px)"
                  />
                </div>
                <div className="featured-project-copy">
                  <p className="featured-project-meta">
                    <span>{category}</span>
                    <span>{project.year}</span>
                  </p>
                  <h3 id={titleId}>{project.title}</h3>
                  <p id={summaryId} className="featured-project-summary">{summary}</p>
                  {project.tech.length > 0 && (
                    <p className="featured-project-tech">{project.tech.slice(0, 3).join(' · ')}</p>
                  )}
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
