import type { Metadata } from 'next'
import { getProjects } from '@/lib/content'
import { ProjectStoryView, storyMetadata } from '../story-view'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return storyMetadata((await params).slug, 'en')
}

export default async function StoryPage({ params }: Props) {
  return ProjectStoryView({ slug: (await params).slug, locale: 'en' })
}
