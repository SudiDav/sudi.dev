import Link from 'next/link'
import { Mail } from 'lucide-react'
import { OutboundLink } from '@/components/outbound-link'
import type { SiteLocale } from '@/lib/locale'
import { socialUrl, type SiteSettings } from '@/lib/site'
import { BACKGROUND, SKILLS } from './about-copy'

type SectionProps = { locale: SiteLocale }

const SOCIALS = [
  { kind: 'github', label: 'GitHub' },
  { kind: 'twitter', label: 'X' },
  { kind: 'linkedin', label: 'LinkedIn' },
  { kind: 'instagram', label: 'Instagram' },
] as const

function EnglishBiography() {
  return (
    <>
      <p>Philosophy came before software for me. It taught me to ask what would have to be true for an explanation to hold. I still ask that question at work, especially when the logs say a payment went through and the person waiting for it says it never arrived.</p>
      <p>Some questions turn into essays. I’ve written about <Link href="/blog/attention-is-all-you-need">attention</Link> and <Link href="/blog/maybe-love-is-the-now">what we give someone when we give them our time</Link>. Others are easier to explore by making something. The little universe on my homepage is one of those experiments, built in Blender with Python.</p>
    </>
  )
}

function FrenchBiography() {
  return (
    <>
      <p>La philosophie est arrivée avant le logiciel. Elle m’a appris à me demander ce qui doit être vrai pour qu’une explication tienne. Je me pose encore cette question au travail, surtout quand les journaux indiquent qu’un paiement a réussi et que la personne qui l’attend n’a rien reçu.</p>
      <p>Parfois, j’en fais un essai. J’ai écrit sur <Link href="/fr/blog/attention-is-all-you-need">l’attention</Link> et sur <Link href="/fr/blog/maybe-love-is-the-now">ce que l’on donne en offrant son temps</Link>. D’autres fois, je préfère construire quelque chose. Le petit univers de ma page d’accueil est une de ces expériences, réalisée avec Blender et Python.</p>
    </>
  )
}

export function Biography({ locale }: SectionProps) {
  const french = locale === 'fr'
  return (
    <section className="sky-shell about-part" aria-labelledby="biography">
      <h2 id="biography">{french ? 'Ne pas se contenter de l’explication officielle.' : 'Refusing the official explanation.'}</h2>
      <div className="about-biography">{french ? <FrenchBiography /> : <EnglishBiography />}</div>
    </section>
  )
}

export function Skills({ locale }: SectionProps) {
  return (
    <section className="sky-shell about-part" aria-labelledby="skills">
      <h2 id="skills">{locale === 'fr' ? 'Compétences et technologies' : 'Skills & technologies'}</h2>
      <dl className="about-skills">
        {SKILLS.map(({ tools, ...label }) => (
          <div key={label.en}>
            <dt>{label[locale]}</dt>
            <dd>{tools}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Background({ locale }: SectionProps) {
  return (
    <section className="sky-shell about-part" aria-labelledby="background">
      <h2 id="background">{locale === 'fr' ? 'Au-delà du code' : 'Beyond the code'}</h2>
      <div className="about-background">
        {BACKGROUND[locale].map(({ title, text }) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function SocialLinks({ social }: { social: SiteSettings['social'] }) {
  return (
    <p className="about-socials">
      {SOCIALS.map(({ kind, label }) => {
        const handle = social[kind]
        return handle ? <OutboundLink key={kind} href={socialUrl(kind, handle)}>{label}</OutboundLink> : null
      })}
    </p>
  )
}

export function Contact({ locale, settings }: SectionProps & { settings: SiteSettings }) {
  const french = locale === 'fr'
  return (
    <section id="contact" className="ink-band" aria-labelledby="contact-title">
      <div className="sky-shell sky-call">
        <div>
          <h2 id="contact-title">{french ? 'Envie de travailler ensemble ?' : 'Interested in working together?'}</h2>
          <p>
            {french
              ? 'Parlez-moi de votre projet et des défis que rencontre votre équipe.'
              : 'Tell me what you’re building and where your team could use a hand.'}
          </p>
        </div>
        <div className="about-reach">
          <a href={`mailto:${settings.email}`} className="sky-button">
            <Mail size={17} aria-hidden="true" />
            {settings.email}
          </a>
          <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="sky-link">{settings.phone}</a>
          <SocialLinks social={settings.social} />
        </div>
      </div>
    </section>
  )
}
