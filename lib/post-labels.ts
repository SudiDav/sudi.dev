import type { SiteLocale } from './locale'

export const FRENCH_CATEGORY_LABELS: Record<string, string> = {
  All: 'Tout',
  Craft: 'Pratiques',
  Life: 'Vie',
  Philosophy: 'Philosophie',
}

const TAG_LABELS: Record<string, string> = {
  Action: 'Action',
  Africa: 'Afrique',
  AI: 'IA',
  Attention: 'Attention',
  Career: 'Carrière',
  Communication: 'Communication',
  'Distributed Systems': 'Systèmes distribués',
  Faith: 'Foi',
  Focus: 'Concentration',
  Life: 'Vie',
  Messaging: 'Messagerie',
  Observability: 'Observabilité',
  Performance: 'Performance',
  Philosophy: 'Philosophie',
  Presence: 'Présence',
  Tracing: 'Traçage',
  '.NET': '.NET',
  'ASP.NET Core': 'ASP.NET Core',
  'C#': 'C#',
  'EF Core': 'EF Core',
  MailKit: 'MailKit',
  'Minimal APIs': 'Minimal APIs',
  OpenTelemetry: 'OpenTelemetry',
  PostgreSQL: 'PostgreSQL',
  SQLite: 'SQLite',
}

export function readingMinutes(readingTime: string): number {
  return Number(readingTime.match(/\d+/)?.[0]) || 1
}

export const categoryLabel = (category: string, locale: SiteLocale) =>
  locale === 'fr' ? (FRENCH_CATEGORY_LABELS[category] ?? category) : category
export const tagLabel = (tag: string, locale: SiteLocale) =>
  locale === 'fr' ? (TAG_LABELS[tag] ?? tag) : tag
