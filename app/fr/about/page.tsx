import AboutView from '@/app/(english)/about/page'
import { sectionMetadata } from '@/lib/seo'

export function generateMetadata() {
  return sectionMetadata(
    'fr',
    '/about',
    'À propos',
    'Depuis Lubumbashi, Sudi M. David explore les systèmes du quotidien à travers le logiciel, la philosophie, l’écriture et la création 3D.',
  )
}

export default function FrenchAboutPage() {
  return <AboutView locale="fr" />
}
