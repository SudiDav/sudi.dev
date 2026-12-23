import type { SiteLocale } from './locale'

const FRENCH_CATEGORIES: Record<string, string> = {
  Fintech: 'Fintech',
  Platforms: 'Plateformes',
  'Side Projects': 'Projets personnels',
}

export function projectCategoryLabel(category: string, locale: SiteLocale): string {
  return locale === 'fr' ? (FRENCH_CATEGORIES[category] ?? category) : category
}
