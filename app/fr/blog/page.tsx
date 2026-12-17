import { sectionMetadata } from '@/lib/seo'
import { BlogIndexView } from '../../(english)/blog/views'

const description = 'Des réflexions sur le génie logiciel, les outils de développement et la création pour le web.'

export function generateMetadata() {
  return sectionMetadata('fr', '/blog', 'Blog', description)
}

export default function FrenchBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>
}) {
  return BlogIndexView({ locale: 'fr', searchParams })
}
