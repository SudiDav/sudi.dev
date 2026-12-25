import { renderToReadableStream } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import HomePage from './page'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
vi.mock('next/image', () => import('vinext/shims/image'))

it('shows the portrait and project pictures whole, never cropped, on Cloudflare', async () => {
  const stream = await renderToReadableStream(await HomePage())
  await stream.allReady
  const markup = await new Response(stream).text()
  const pictures = (markup.match(/<img\b[^>]*>/g) ?? []).filter((picture) => /images(\/|%2F)(work|sudi-cutout)/.test(picture))

  expect(pictures).toHaveLength(4)
  for (const picture of pictures) expect(picture).toMatch(/object-fit: ?contain/)
})
