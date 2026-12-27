type View = {
  location: { pathname: string; hash: string }
  addEventListener: (type: 'popstate', listener: () => void, options: { capture: boolean }) => void
  removeEventListener: (type: 'popstate', listener: () => void, options: { capture: boolean }) => void
  scrollTo: (options: ScrollToOptions) => void
}

export type PageOpenings = ReturnType<typeof watchPageOpenings>

export function watchPageOpenings(view: View) {
  /** Path of the page on screen, or null before the first page. */
  let shown: string | null = null
  /** Path that Back or Forward is returning to, or null after a link. */
  let returningTo: string | null = null

  const rememberReturn = () => {
    returningTo = view.location.pathname
  }
  view.addEventListener('popstate', rememberReturn, { capture: true })

  return {
    open() {
      const path = view.location.pathname
      const isOpenedByLink = shown !== null && shown !== path && returningTo !== path
      shown = path
      returningTo = null
      if (isOpenedByLink && !view.location.hash) view.scrollTo({ top: 0, behavior: 'instant' })
    },
    stop() {
      view.removeEventListener('popstate', rememberReturn, { capture: true })
    },
  }
}
