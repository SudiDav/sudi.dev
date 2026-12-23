import Image from 'next/image'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FilterBar } from '@/components/filter-bar'
import { WorkProjectCard } from '@/components/work-project-card'
import { CompanyShowcase } from '@/components/company-showcase'
import { getProjects } from '@/lib/content'
import { filterProjects, PROJECT_FILTERS } from '@/lib/filters'
import { localePath, type SiteLocale } from '@/lib/locale'
import { sectionMetadata } from '@/lib/seo'
import '../ink-page.css'
import '../sky-page.css'
import './work-page.css'

const DESCRIPTION = 'I build software that helps banks clear payments, schools track attendance, and farmers find buyers.'
const DESCRIPTION_FR = 'Je développe des logiciels qui aident les banques à traiter les paiements, les écoles à suivre les présences et les agriculteurs à trouver des acheteurs.'

export function generateMetadata() {
  return sectionMetadata('en', '/work', 'Work', DESCRIPTION)
}

const COLUMNS = 3

export default async function WorkPage({
  searchParams,
  locale = 'en',
}: {
  searchParams: Promise<{ category?: string }>
  locale?: SiteLocale
}) {
  const fr = locale === 'fr'
  const { category } = await searchParams
  const active = PROJECT_FILTERS.find(option => option === category) ?? 'All'
  const projects = filterProjects(await getProjects(locale), active)
  const count = projects.length
  const projectLabel = fr ? (count > 1 ? 'projets' : 'projet') : (count === 1 ? 'project' : 'projects')
  const hasLead = count % COLUMNS === 1

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />

      <main className="flex-1">
        <div className="ink-band">
          <div className="sky-shell work-hero">
            <div>
              <nav className="sky-path" aria-label={fr ? 'Fil d’Ariane' : 'Breadcrumb'}>
                <Link href={localePath(locale, '/')} aria-label={fr ? 'Accueil' : 'Home'}>~</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{fr ? 'projets' : 'work'}</span>
              </nav>
              <h1>{fr ? 'Projets sélectionnés' : 'Selected work'}</h1>
              <p>{fr ? DESCRIPTION_FR : DESCRIPTION}</p>
            </div>
            <Image
              src="/images/work/portfolio.webp"
              width={1200}
              height={852}
              alt=""
              className="work-portfolio"
              sizes="(min-width: 1156px) 416px, 36vw"
              loading="eager"
            />
          </div>
        </div>

        <section id="all-projects" aria-label={fr ? 'Galerie de projets' : 'Project gallery'} className="sky-shell work-gallery scroll-mt-6">
          <div className="work-filters">
            <FilterBar
              options={PROJECT_FILTERS}
              active={active}
              label={fr ? 'Filtrer les projets par catégorie' : 'Filter projects by category'}
              labels={fr ? { All: 'Tous', Fintech: 'Fintech', Platforms: 'Plateformes', 'Side Projects': 'Projets personnels' } : undefined}
              size="work"
            />
            <p role="status">{`${count} ${projectLabel}`}</p>
          </div>

          {count === 0 ? (
            <p className="py-12 text-sm text-text-secondary">
              {fr ? 'Aucun projet dans cette catégorie pour le moment.' : 'No projects in this category yet.'}
            </p>
          ) : (
            <div className="work-project-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <WorkProjectCard key={project.slug} project={project} locale={locale} lead={hasLead && index === 0} />
              ))}
            </div>
          )}
        </section>
        <CompanyShowcase locale={locale} />
      </main>

      <SiteFooter locale={locale} />
    </div>
  )
}
