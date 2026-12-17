export type SiteLocale = 'en' | 'fr'

export function localePath(locale: SiteLocale, path: string): string {
  return locale === 'en' ? path : path === '/' ? '/fr' : `/fr${path}`
}

export function publicPath(pathname: string): string {
  return pathname.replace(/^\/fr(?=\/|$)/, '') || '/'
}

export function languageAlternates(path: string) {
  return { en: path, fr: localePath('fr', path) }
}
