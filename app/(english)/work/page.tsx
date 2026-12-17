import Image from 'next/image'
import { BriefcaseBusiness, Globe2 } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FilterBar } from '@/components/filter-bar'
import { WorkProjectCard } from '@/components/work-project-card'
import { CompanyShowcase } from '@/components/company-showcase'
import { WORK_GUTTER } from '@/components/layout'
import { getProjects } from '@/lib/content'
import { filterProjects, PROJECT_FILTERS } from '@/lib/filters'
import type { SiteLocale } from '@/lib/locale'
import { sectionMetadata } from '@/lib/seo'
import '../ink-page.css'
import './work-hero.css'
import '@/components/work-exhibition.css'

const DESCRIPTION = 'I build software that helps banks clear payments, schools track attendance, and farmers find buyers.'
const DESCRIPTION_FR = 'Je développe des logiciels qui aident les banques à traiter les paiements, les écoles à suivre les présences et les agriculteurs à trouver des acheteurs.'

export function generateMetadata() {
  return sectionMetadata('en', '/work', 'Work', DESCRIPTION)
}

const CAREER_START = 2017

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
  const years = new Date().getFullYear() - CAREER_START

  return (
    <div className="ink-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />

      <main className="flex-1">
        <div className="ink-band">
          <div className={`work-hero mx-auto max-w-[1440px] ${WORK_GUTTER}`}>
            <div className="work-hero-copy">
              <div className="work-path" aria-hidden="true">
                <span>~</span> / <span>{fr ? 'projets' : 'work'}</span>
              </div>
              <h1>{fr ? 'Sélection de projets' : 'Selected work'}</h1>
              <p>{fr ? DESCRIPTION_FR : DESCRIPTION}</p>
              <ul className="work-experience">
                <li>
                  <BriefcaseBusiness size={17} aria-hidden="true" />
                  {fr ? `Plus de ${years} ans d’expérience` : `${years}+ years of experience`}
                </li>
                <li>
                  <Globe2 size={17} aria-hidden="true" />
                  {fr ? 'Afrique et Europe' : 'Africa and Europe'}
                </li>
              </ul>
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

        <div className="mx-auto max-w-[1440px]">
          <section id="all-projects" aria-label={fr ? 'Galerie de projets' : 'Project gallery'} className={`work-gallery scroll-mt-6 ${WORK_GUTTER}`}>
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
                {projects.map(project => <WorkProjectCard key={project.slug} project={project} locale={locale} />)}
              </div>
            )}
          </section>
          <CompanyShowcase locale={locale} />
        </div>
      </main>

      <SiteFooter locale={locale} />
    </div>
  )
}
