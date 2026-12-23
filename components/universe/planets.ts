import type { SiteLocale } from '@/lib/locale'

export type PlanetId = 'emotion' | 'energy' | 'vibration' | 'frequency' | 'reality'

type Planet = {
  id: PlanetId
  /** Place on the ground plane, as x and z in model units. */
  place: [number, number]
  /** Surface colours, in hex. */
  colour: { day: string; night: string }
  name: Record<SiteLocale, string>
  reflection: Record<SiteLocale, string>
}

export const PLANETS: Planet[] = [
  {
    id: 'emotion',
    place: [-4, 0.5],
    colour: { day: '#c2185b', night: '#ff5f97' },
    name: { en: 'Emotion', fr: 'Émotion' },
    reflection: {
      en: 'Notice the feeling before you name it. There is room for both light and shadow.',
      fr: 'Accueillez ce que vous ressentez avant de le nommer. Il y a de la place pour la lumière comme pour l’ombre.',
    },
  },
  {
    id: 'energy',
    place: [-5.15, -0.64],
    colour: { day: '#bd7a00', night: '#f5b21e' },
    name: { en: 'Energy', fr: 'Énergie' },
    reflection: {
      en: 'Let emotion become movement: a conversation, a question, a first step. Choose where your attention goes.',
      fr: 'Laissez l’émotion devenir un mouvement, une conversation, une question ou un premier pas. Choisissez où porter votre attention.',
    },
  },
  {
    id: 'vibration',
    place: [2.5, -3.6],
    colour: { day: '#5f22c4', night: '#8250ff' },
    name: { en: 'Vibration', fr: 'Vibration' },
    reflection: {
      en: 'Some moments invite stillness. Others ask you to move. Make space to listen to both.',
      fr: 'Certains moments invitent au calme. D’autres vous mettent en mouvement. Prenez le temps d’écouter les deux.',
    },
  },
  {
    id: 'frequency',
    place: [4, 0.5],
    colour: { day: '#006b5d', night: '#2fcbb4' },
    name: { en: 'Frequency', fr: 'Fréquence' },
    reflection: {
      en: 'The things you practise become familiar. Return to the habits and intentions you want to live by.',
      fr: 'Ce que vous pratiquez devient familier. Revenez aux habitudes et aux intentions qui comptent pour vous.',
    },
  },
  {
    id: 'reality',
    place: [0, 4.3],
    colour: { day: '#1746ab', night: '#5b8dff' },
    name: { en: 'Reality', fr: 'Réalité' },
    reflection: {
      en: 'Bring reflection into the everyday. A small, conscious action is a place to begin.',
      fr: 'Faites une place à la réflexion dans le quotidien. Un petit geste conscient suffit pour commencer.',
    },
  },
]
