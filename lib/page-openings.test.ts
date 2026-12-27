import { describe, expect, it } from 'vitest'
import { watchPageOpenings } from '@/lib/page-openings'

function browserAt(pathname: string) {
  const view = Object.assign(new EventTarget(), {
    location: { pathname, hash: '' },
    scrollY: 0,
    scrollTo: ({ top = 0 }: ScrollToOptions) => {
      view.scrollY = top
    },
  })
  return view
}

describe('opening a page', () => {
  it('a page opened from a link starts at the top, even on the first visit', () => {
    const view = browserAt('/work')
    const openings = watchPageOpenings(view)
    openings.open()
    view.scrollY = 1800

    view.location.pathname = '/work/almafrica'
    openings.open()

    expect(view.scrollY).toBe(0)
  })
})
