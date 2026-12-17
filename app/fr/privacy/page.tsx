import PrivacyView from '@/app/(english)/privacy/page'
import { sectionMetadata } from '@/lib/seo'

export function generateMetadata() {
  return sectionMetadata(
    'fr',
    '/privacy',
    'Confidentialité',
    'Ce que ce site collecte, ce qu’il ne collecte pas et comment demander la suppression de vos données.',
  )
}

export default function FrenchPrivacyPage() {
  return <PrivacyView locale="fr" />
}
