import type { SiteLocale } from '@/lib/locale'
import './philosophical-identity.css'

export function PhilosophicalIdentity({ name, locale = 'en' }: { name: string; locale?: SiteLocale }) {
  return (
    <div className="philosophical-identity">
      <p className="identity-terminal" aria-hidden="true">
        <span>~$</span>
        <span className="identity-command">whoami</span>
      </p>
      <h1 id="home-name">{name}</h1>
      <p className="identity-role">
        {locale === 'fr' ? 'Ingénieur logiciel et consultant' : 'Software engineer & consultant'}
      </p>
    </div>
  )
}
