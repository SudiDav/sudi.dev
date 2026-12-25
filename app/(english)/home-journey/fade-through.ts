/** Time to fade out, and again to fade back in, in milliseconds. */
const FADE = 220

export async function fadeThrough(parts: HTMLElement[], change: () => void) {
  const fades = parts.map((part) => part.animate({ opacity: [1, 0] }, { duration: FADE, easing: 'ease-in-out', fill: 'forwards' }))
  await Promise.all(fades.map((fade) => fade.finished))
  change()
  fades.forEach((fade) => fade.reverse())
}
