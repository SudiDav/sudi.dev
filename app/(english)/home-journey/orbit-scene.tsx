import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PLANETS } from '@/components/universe/planets'
import { localePath, type SiteLocale } from '@/lib/locale'
import { JOURNEY_COPY } from './journey-copy'

export function OrbitScene({ locale, name }: { locale: SiteLocale; name: string }) {
  const copy = JOURNEY_COPY[locale]
  const role = copy.role.charAt(0).toLowerCase() + copy.role.slice(1)
  return (
    <section className="journey-stage journey-orbit ink-band" data-stage="orbit" aria-labelledby="planet-visit">
      <div className="journey-pin">
        <div className="sky-shell">
          <div className="journey-steps">
            <div data-step>
              <h2 id="planet-visit">{copy.visitTitle}</h2>
              <p>{copy.visitText} <span className="journey-hint">{copy.visitHint}</span></p>
            </div>
            {PLANETS.map((planet) => (
              <div key={planet.id} data-step data-tone={planet.id}>
                <h3>{planet.name[locale]}</h3>
                <p>{planet.reflection[locale]}</p>
              </div>
            ))}
            <div data-step data-shown-at="1">
              <h3>{copy.self}</h3>
              <p>{name}, {role}.</p>
              <Link href={localePath(locale, '/about')} className="sky-link">
                {copy.about}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <ol className="journey-stops" aria-label={copy.planets}>
            {PLANETS.map((planet, index) => (
              <li key={planet.id}>
                <button type="button" data-stop data-tone={planet.id} data-visit={index + 1}>
                  <span>{planet.name[locale]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
