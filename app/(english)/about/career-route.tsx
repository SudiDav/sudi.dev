import Image from 'next/image'
import type { SiteLocale } from '@/lib/locale'
import { career, type CareerStep } from './career'

const COMPANY_SEPARATOR = ' · '

function CareerStop({ step }: { step: CareerStep }) {
  const [company, place] = step.company.split(COMPANY_SEPARATOR)
  return (
    <li>
      <div>
        <p className="career-place">{place}</p>
        <p className="career-period">{step.period}</p>
      </div>
      <div>
        {step.logo && <Image src={step.logo} alt="" width={44} height={44} unoptimized />}
        <h3>{step.role}</h3>
        <p className="career-company">{company}</p>
        <p>{step.description}</p>
      </div>
    </li>
  )
}

export function CareerRoute({ locale }: { locale: SiteLocale }) {
  return (
    <section className="sky-shell about-part" aria-labelledby="experience">
      <h2 id="experience">{locale === 'fr' ? 'Mon parcours professionnel' : 'Where I’ve worked'}</h2>
      <ol className="career-route">
        {career[locale].map((step) => <CareerStop key={`${step.company}-${step.period}`} step={step} />)}
      </ol>
    </section>
  )
}
