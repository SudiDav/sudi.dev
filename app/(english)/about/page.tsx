import Link from 'next/link'
import { Code2, Container, Layout, Mail, Phone, Server } from 'lucide-react'
import { GithubIcon, InstagramIcon, LinkedinIcon, TwitterIcon } from '@/components/brand-icons'
import { CareerStepper } from '@/components/career-stepper/career-stepper'
import { OutboundLink } from '@/components/outbound-link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { localePath, type SiteLocale } from '@/lib/locale'
import { sectionMetadata } from '@/lib/seo'
import { getSettings, socialUrl } from '@/lib/site'
import { AboutHero } from './about-hero'
import { career } from './career'
import '../ink-page.css'
import './profile.css'

export function generateMetadata() {
  return sectionMetadata(
    'en',
    '/about',
    'About',
    'Sudi M. David explores the systems behind everyday life through software, philosophy, writing and 3D design from Lubumbashi.',
  )
}

const SKILLS = [
  { Icon: Code2, en: 'Languages', fr: 'Langages', items: ['C#', 'TypeScript', 'JavaScript', 'SQL'] },
  { Icon: Server, en: 'Backend', fr: 'Backend', items: ['.NET / ASP.NET Core', 'NestJS', 'Node.js', 'Entity Framework Core'] },
  { Icon: Layout, en: 'Frontend', fr: 'Frontend', items: ['React', 'Vue', 'Next.js', 'Tailwind'] },
  {
    Icon: Container,
    en: 'Data & infrastructure',
    fr: 'Données et infrastructure',
    items: ['SQL Server · PostgreSQL', 'MongoDB · RabbitMQ', 'Docker · Kubernetes', 'AWS · DigitalOcean', 'Cloudflare · Coolify'],
  },
]

const BACKGROUND = {
  en: [
    {
      title: 'Education',
      text: 'I studied information technology at Sikkim Manipal University in Kampala from 2013 to 2017. I earned a BSc and graduated in the top 10% of my class.',
    },
    {
      title: 'Languages',
      text: 'Swahili and French are my native languages. I speak English at C2 level.',
    },
    {
      title: 'Facebook Developer Challenge, 2018',
      text: 'I built JusticeBot, a chatbot that explains legal procedures in plain language and connects people to legal services for free.',
    },
    {
      title: 'What I’m working on',
      text: 'Alongside my work at Almafrica and consulting, I experiment with microservices. My latest side project is a car auction platform.',
    },
  ],
  fr: [
    {
      title: 'Études',
      text: 'J’ai étudié les technologies de l’information à l’Université Sikkim Manipal de Kampala de 2013 à 2017. J’ai obtenu ma licence parmi les 10 % les mieux classés de ma promotion.',
    },
    {
      title: 'Langues',
      text: 'Le swahili et le français sont mes langues maternelles. Je parle anglais au niveau C2.',
    },
    {
      title: 'Facebook Developer Challenge, 2018',
      text: 'J’ai créé JusticeBot, un chatbot qui explique les démarches juridiques en termes simples et met gratuitement les personnes en relation avec des services juridiques.',
    },
    {
      title: 'Mes projets actuels',
      text: 'En parallèle de mon travail chez Almafrica et de mes missions de conseil, j’expérimente avec les microservices. Mon dernier projet personnel est une plateforme d’enchères automobiles.',
    },
  ],
}

function Biography({ locale }: { locale: SiteLocale }) {
  const french = locale === 'fr'
  const attention = localePath(locale, '/blog/attention-is-all-you-need')
  const time = localePath(locale, '/blog/maybe-love-is-the-now')

  return (
    <section className="profile-section profile-bio" aria-label={french ? 'Biographie' : 'Biography'}>
      <h2>{french ? 'Ne pas se contenter de l’explication officielle.' : 'Refusing the official explanation.'}</h2>
      <div>
        {french ? (
          <>
            <p>La philosophie est arrivée avant le logiciel. Elle m’a appris à me demander ce qui doit être vrai pour qu’une explication tienne. Je me pose encore cette question au travail, surtout quand les journaux indiquent qu’un paiement a réussi et que la personne qui l’attend n’a rien reçu.</p>
            <p>Parfois, j’en fais un essai. J’ai écrit sur <Link href={attention}>l’attention</Link> et sur <Link href={time}>ce que l’on donne en offrant son temps</Link>. D’autres fois, je préfère construire quelque chose. Le petit univers de ma page d’accueil est une de ces expériences, réalisée avec Blender et Python.</p>
          </>
        ) : (
          <>
            <p>Philosophy came before software for me. It taught me to ask what would have to be true for an explanation to hold. I still ask that question at work, especially when the logs say a payment went through and the person waiting for it says it never arrived.</p>
            <p>Some questions turn into essays. I’ve written about <Link href={attention}>attention</Link> and <Link href={time}>what we give someone when we give them our time</Link>. Others are easier to explore by making something. The little universe on my homepage is one of those experiments, built in Blender with Python.</p>
          </>
        )}
      </div>
    </section>
  )
}

export default async function AboutPage({ locale = 'en' }: { locale?: SiteLocale } = {}) {
  const french = locale === 'fr'
  const settings = await getSettings()
  const location = french ? settings.location.replace(/DR Congo|DRC/, 'RDC') : settings.location
  const socials = [
    { kind: 'github', label: 'GitHub', Icon: GithubIcon },
    { kind: 'twitter', label: 'X', Icon: TwitterIcon },
    { kind: 'linkedin', label: 'LinkedIn', Icon: LinkedinIcon },
    { kind: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  ] as const

  return (
    <div className="about-page ink-page flex min-h-screen flex-col bg-bg-primary">
      <SiteHeader locale={locale} />
      <main className="flex-1">
        <AboutHero
          locale={locale}
          name={settings.displayName}
          location={location}
          portraitSrc={settings.portrait || settings.avatar}
        />

        <div className="about-shell">
          <Biography locale={locale} />
          <section className="profile-section" aria-labelledby="experience">
            <h2 id="experience">{french ? 'Mon parcours professionnel' : 'Where I’ve worked'}</h2>
            <CareerStepper steps={career[locale]} nowLabel={french ? 'Aujourd’hui' : 'Now'} />
          </section>

          <section className="profile-section" aria-labelledby="skills">
            <h2 id="skills">{french ? 'Compétences et technologies' : 'Skills & technologies'}</h2>
            <div className="profile-skills">
              {SKILLS.map(({ Icon, items, ...label }) => (
                <div key={label.en}>
                  <h3><Icon size={18} aria-hidden="true" />{label[locale]}</h3>
                  <ul>
                    {items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="profile-section" aria-labelledby="background">
            <h2 id="background">{french ? 'Au-delà du code' : 'Beyond the code'}</h2>
            <div className="profile-background">
              {BACKGROUND[locale].map(({ title, text }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section id="contact" className="profile-contact ink-band" aria-labelledby="contact-title">
          <div className="about-shell">
            <div>
              <h2 id="contact-title">{french ? 'Envie de travailler ensemble ?' : 'Interested in working together?'}</h2>
              <p>{french ? 'Parlez-moi de votre projet et des défis que rencontre votre équipe.' : 'Tell me what you’re building and where your team could use a hand.'}</p>
            </div>
            <div className="profile-contact-links">
              <a href={`mailto:${settings.email}`} className="about-primary">
                <Mail size={17} aria-hidden="true" />
                {settings.email}
              </a>
              <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}>
                <Phone size={16} aria-hidden="true" />
                {settings.phone}
              </a>
              <div className="profile-socials">
                {socials.map(({ kind, label, Icon }) => {
                  const handle = settings.social[kind]
                  return handle ? (
                    <OutboundLink key={kind} href={socialUrl(kind, handle)} aria-label={label}>
                      <Icon size={18} aria-hidden="true" />
                    </OutboundLink>
                  ) : null
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}
