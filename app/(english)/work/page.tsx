import Image from 'next/image'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FilterBar } from '@/components/filter-bar'
import { WorkProjectCard } from '@/components/work-project-card'
import { CompanyShowcase } from '@/components/company-showcase'
import { getProjects } from '@/lib/content'
import type { Project } from '@/lib/content.types'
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

const LABELS = {
  en: {
    title: 'Selected work',
    lede: DESCRIPTION,
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    current: 'work',
    gallery: 'Project gallery',
    filter: 'Filter projects by category',
    categories: undefined,
    none: 'No projects in this category yet.',
    count: (total: number) => `${total} ${total === 1 ? 'project' : 'projects'}`,
  },
  fr: {
    title: 'Projets sélectionnés',
    lede: DESCRIPTION_FR,
    breadcrumb: 'Fil d’Ariane',
    home: 'Accueil',
    current: 'projets',
    gallery: 'Galerie de projets',
    filter: 'Filtrer les projets par catégorie',
    categories: { All: 'Tous', Fintech: 'Fintech', Platforms: 'Plateformes', 'Side Projects': 'Projets personnels' },
    none: 'Aucun projet dans cette catégorie pour le moment.',
    count: (total: number) => `${total} ${total > 1 ? 'projets' : 'projet'}`,
  },
}

function WorkHero({ locale }: { locale: SiteLocale }) {
  const labels = LABELS[locale]
  return (
    <div className="ink-band">
      <div className="sky-shell work-hero">
        <div>
          <nav className="sky-path" aria-label={labels.breadcrumb}>
            <Link href={localePath(locale, '/')} aria-label={labels.home}>~</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{labels.current}</span>
          </nav>
          <h1>{labels.title}</h1>
          <p>{labels.lede}</p>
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
  )
}

function ProjectGrid({ projects, locale }: { projects: Project[]; locale: SiteLocale }) {
  if (projects.length === 0) return <p className="py-12 text-sm text-text-secondary">{LABELS[locale].none}</p>
  const hasLead = projects.length % COLUMNS === 1
  return (
    <div className="work-project-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <WorkProjectCard key={project.slug} project={project} locale={locale} lead={hasLead && index === 0} />
      ))}
    </div>
  )
}

type WorkPageProps = { searchParams: Promise<{ category?: string }>; locale?: SiteLocale }

export default async function WorkPage({ searchParams, locale = 'en' }: WorkPageProps) {
  const labels = LABELS[locale]
  const { category } = await searchParams
  const active = PROJECT_FILTERS.find(option => option === category) ?? 'All'
  const projects = filterProjects(await getProjects(locale), active)

  return (
    <div className="ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />
      <main className="flex-1">
        <WorkHero locale={locale} />
        <section id="all-projects" aria-label={labels.gallery} className="sky-shell work-gallery scroll-mt-6">
          <div className="work-filters">
            <FilterBar options={PROJECT_FILTERS} active={active} label={labels.filter} labels={labels.categories} size="work" />
            <p role="status">{labels.count(projects.length)}</p>
          </div>
          <ProjectGrid projects={projects} locale={locale} />
        </section>
        <CompanyShowcase locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}
