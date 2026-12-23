import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProjectArtwork } from '@/components/project-artwork/project-artwork'
import type { Project } from '@/lib/content.types'
import { localePath, type SiteLocale } from '@/lib/locale'
import { projectCategoryLabel } from '@/lib/project-labels'
import './work-project-card.css'

type Props = {
  project: Project
  locale?: SiteLocale
  /** Shows the project across the full row, with its tension. */
  lead?: boolean
}

const CARD_SIZES = '(min-width: 1344px) 380px, (min-width: 1024px) 29vw, (min-width: 640px) 43vw, 92vw'
const LEAD_SIZES = '(min-width: 1344px) 700px, (min-width: 704px) 52vw, 92vw'

export function WorkProjectCard({ project, locale = 'en', lead = false }: Props) {
  const { slug, title, year, category, description, shortDescription, tension } = project

  return (
    <article id={slug} className={lead ? 'work-project-card work-project-card--lead' : 'work-project-card'}>
      <Link href={localePath(locale, `/work/${slug}`)}>
        <ProjectArtwork project={project} sizes={lead ? LEAD_SIZES : CARD_SIZES} />
        <div className="work-project-body">
          <p className="work-project-meta">
            <span>{projectCategoryLabel(category, locale)}</span>
            <span>{year}</span>
          </p>
          <h2>{title}</h2>
          <p>{shortDescription ?? description}</p>
          {lead && tension && <p>{tension}</p>}
          <span className="sky-link">
            {locale === 'fr' ? 'Lire l’histoire' : 'Read the story'}
            <ArrowRight size={17} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  )
}
