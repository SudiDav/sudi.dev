import { describe, expect, it } from 'vitest'
import { CENTRE } from './map'
import { isSunUp } from './sun'
import { NEXT_MODE, themeBootstrapScript } from './theme'

const MINUTE = 60_000
const NOON = Date.parse('2026-12-21T10:00:00Z')
const MIDNIGHT = Date.parse('2026-12-21T22:00:00Z')

function openPage({ saved, deviceIsLight, now }: { saved: string | null; deviceIsLight: boolean; now: number }) {
  const classes = new Set<string>()
  const documentElement = {
    dataset: {},
    classList: { toggle: (name: string, on: boolean) => (on ? classes.add(name) : classes.delete(name)) },
  }
  new Function('localStorage', 'window', 'document', 'Date', themeBootstrapScript)(
    { getItem: () => saved },
    { matchMedia: () => ({ matches: deviceIsLight }) },
    { documentElement },
    { now: () => now },
  )
  return { classes: [...classes], ...documentElement.dataset }
}

const NIGHT = ['dark-admin']
const DAY = ['light']

describe('Night, Day and Balance', () => {
  it.each([
    ['2026-03-20T04:14:01Z', '2026-03-20T16:21:05Z'],
    ['2026-06-21T04:28:38Z', '2026-06-21T15:55:08Z'],
    ['2026-09-23T03:58:51Z', '2026-09-23T16:06:04Z'],
    ['2026-12-21T03:43:45Z', '2026-12-21T16:32:27Z'],
  ])('Balance turns light at sunrise and dark at sunset in Lubumbashi (%s)', (sunrise, sunset) => {
    const sunIsUp = (time: string, minutes: number) => isSunUp(Date.parse(time) + minutes * MINUTE, ...CENTRE)

    expect(sunIsUp(sunrise, -4)).toBe(false)
    expect(sunIsUp(sunrise, 4)).toBe(true)
    expect(sunIsUp(sunset, -4)).toBe(true)
    expect(sunIsUp(sunset, 4)).toBe(false)
  })

  it.each([
    { saved: 'balance', deviceIsLight: false, now: NOON, classes: DAY, themeChoice: 'balance' },
    { saved: 'balance', deviceIsLight: true, now: MIDNIGHT, classes: NIGHT, themeChoice: 'balance' },
    { saved: null, deviceIsLight: true, now: MIDNIGHT, classes: DAY, themeChoice: 'system' },
    { saved: null, deviceIsLight: false, now: NOON, classes: NIGHT, themeChoice: 'system' },
  ])('the page opens in the right mode before anything shows ($saved, light device: $deviceIsLight)', ({ classes, themeChoice, ...visit }) => {
    expect(openPage(visit)).toEqual({ classes, themeChoice })
  })

  it.each([
    { saved: 'light', deviceIsLight: false, now: MIDNIGHT, classes: DAY },
    { saved: 'dark', deviceIsLight: true, now: NOON, classes: NIGHT },
  ])('a $saved choice saved before this change still works', ({ classes, ...visit }) => {
    expect(openPage(visit)).toEqual({ classes, themeChoice: visit.saved })
  })

  it('the button goes Night, Day, Balance, then Night', () => {
    expect(NEXT_MODE.dark).toBe('light')
    expect(NEXT_MODE.light).toBe('balance')
    expect(NEXT_MODE.balance).toBe('dark')
  })
})
