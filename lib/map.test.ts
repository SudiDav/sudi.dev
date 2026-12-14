import { describe, expect, it } from 'vitest'
import { CENTRE, MAP_URL, MAP_ZOOM, PREVIEW_ZOOM, TILE_URL } from './map'

describe('public location map', () => {
  it('opens the same pin and zoom shown by the interactive map', () => {
    const url = new URL(MAP_URL)
    const [lat, lng] = CENTRE
    expect(url.origin).toBe('https://www.openstreetmap.org')
    expect(url.searchParams.get('mlat')).toBe(String(lat))
    expect(url.searchParams.get('mlon')).toBe(String(lng))
    expect(url.hash).toBe(`#map=${MAP_ZOOM}/${lat}/${lng}`)
    expect(PREVIEW_ZOOM).toBeGreaterThanOrEqual(10)
    expect(MAP_ZOOM).toBeGreaterThanOrEqual(PREVIEW_ZOOM)
  })

  it('uses the public OpenStreetMap tile endpoint', () => {
    expect(TILE_URL).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png')
  })
})
