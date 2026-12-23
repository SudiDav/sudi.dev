import type { Metadata } from 'next'
import { ProjectStoryView, storyMetadata } from '@/app/(english)/work/story-view'
import { getProjects } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getProjects('fr')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return storyMetadata((await params).slug, 'fr')
}

export default async function FrenchStoryPage({ params }: Props) {
  return ProjectStoryView({ slug: (await params).slug, locale: 'fr' })
}
