import type { SiteLocale } from '@/lib/locale'

export type CareerStep = {
  role: string
  period: string
  /** Company and place, separated by a middle dot. */
  company: string
  description: string
  logo?: string
}

export const career: Record<SiteLocale, CareerStep[]> = {
  en: [
    {
      role: 'Software Engineering Consultant & Entrepreneur',
      period: 'Apr 2026 — Present',
      company: 'Almafrica · Lubumbashi, DR Congo',
      logo: '/images/companies/almafrica.svg',
      description: 'Building and consulting on the platform behind inclusive agricultural value chains, connecting smallholder farmers with buyers, financing and logistics. Developing containerized services with TypeScript, Node.js, PostgreSQL, Docker, C# and .NET.',
    },
    {
      role: 'Full-Stack Engineer',
      period: 'Feb 2024 — Apr 2026',
      company: 'IST Africa · Remote, Denmark',
      logo: '/images/companies/ist-africa.png',
      description: 'Led the redevelopment of a school management system for Danish schools, starting with the Absence module. Worked across distributed teams spanning several regions.',
    },
    {
      role: 'Cloud, DevOps & Software Engineer',
      period: 'Feb 2021 — Jan 2024',
      company: 'Altech Group · Goma, DR Congo (Hybrid)',
      logo: '/images/companies/altech-group.svg',
      description: 'Deployed and operated applications on AWS and DigitalOcean while leading a six-developer team that shipped a loan asset management system. Integrated Spark Energy and Omnivoltaic into business operations, and the Xero and Telerivet APIs to cut the finance team’s manual workload.',
    },
    {
      role: 'Full-Stack Engineer',
      period: 'Apr 2018 — Dec 2019',
      company: 'Fintech International · Kigali',
      logo: '/images/companies/fintech-international.png',
      description: 'Built a reporting system for AB Bank on top of CHEQUEPOINT that cut user-side paperwork by 70%. Automated file generation into NCBA’s core banking system and replaced manual reconciliation with a balance-checking web service.',
    },
    {
      role: 'Full-Stack Engineer',
      period: 'Feb 2017 — Mar 2018',
      company: 'Fintech International · Kampala',
      logo: '/images/companies/fintech-international.png',
      description: 'Connected local banks to the central bank through CHEQUEPOINT. Migrated a legacy banking system to MSSQL and ASP.NET, reducing user-facing errors by 85%.',
    },
  ],
  fr: [
    {
      role: 'Consultant en ingénierie logicielle et entrepreneur',
      period: 'avr. 2026 — aujourd’hui',
      company: 'Almafrica · Lubumbashi, RD Congo',
      logo: '/images/companies/almafrica.svg',
      description: 'Je développe et conseille la plateforme qui soutient des chaînes de valeur agricoles inclusives, en reliant les petits exploitants aux acheteurs, au financement et à la logistique. Je conçois des services conteneurisés avec TypeScript, Node.js, PostgreSQL, Docker, C# et .NET.',
    },
    {
      role: 'Ingénieur full stack',
      period: 'févr. 2024 — avr. 2026',
      company: 'IST Africa · À distance, Danemark',
      logo: '/images/companies/ist-africa.png',
      description: 'J’ai dirigé la refonte d’un système de gestion scolaire pour des établissements danois, en commençant par le module Absence. J’ai travaillé au sein d’équipes réparties dans plusieurs régions.',
    },
    {
      role: 'Ingénieur cloud, DevOps et logiciel',
      period: 'févr. 2021 — janv. 2024',
      company: 'Altech Group · Goma, RD Congo (hybride)',
      logo: '/images/companies/altech-group.svg',
      description: 'J’ai déployé et exploité des applications sur AWS et DigitalOcean tout en dirigeant une équipe de six développeurs qui a livré un système de gestion de prêts et d’actifs. J’ai intégré Spark Energy et Omnivoltaic aux opérations, ainsi que les API de Xero et Telerivet afin de réduire le travail manuel de l’équipe financière.',
    },
    {
      role: 'Ingénieur full stack',
      period: 'avr. 2018 — déc. 2019',
      company: 'Fintech International · Kigali',
      logo: '/images/companies/fintech-international.png',
      description: 'J’ai créé pour AB Bank un système de rapports reposant sur CHEQUEPOINT, qui a réduit de 70 % les tâches administratives des utilisateurs. J’ai automatisé la génération de fichiers vers le système bancaire central de NCBA et remplacé le rapprochement manuel par un service web de vérification des soldes.',
    },
    {
      role: 'Ingénieur full stack',
      period: 'févr. 2017 — mars 2018',
      company: 'Fintech International · Kampala',
      logo: '/images/companies/fintech-international.png',
      description: 'J’ai connecté des banques locales à la banque centrale par CHEQUEPOINT. J’ai migré un ancien système bancaire vers MSSQL et ASP.NET, réduisant de 85 % les erreurs rencontrées par les utilisateurs.',
    },
  ],
}
