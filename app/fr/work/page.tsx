import WorkView from '@/app/(english)/work/page'
import { localizedMetadata } from '@/lib/locale'

export const metadata = localizedMetadata(
  'fr',
  '/work',
  'Projets',
  'Je développe des logiciels qui aident les banques à traiter les paiements, les écoles à suivre les présences et les agriculteurs à trouver des acheteurs.',
)

export default function FrenchWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  return <WorkView searchParams={searchParams} locale="fr" />
}
