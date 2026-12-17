import { sectionMetadata } from '@/lib/seo'
import { BlogIndexView } from './views'

const description = 'Thoughts on software engineering, developer tooling, and building for the web.'

export function generateMetadata() {
  return sectionMetadata('en', '/blog', 'Blog', description)
}

export default function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>
}) {
  return BlogIndexView({ locale: 'en', searchParams })
}
