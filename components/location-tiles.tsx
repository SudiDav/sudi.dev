'use client'

import { useEffect, useRef, useState } from 'react'
import { CENTRE, MAP_ZOOM, PREVIEW_ZOOM, TILE_URL } from '@/lib/map'
import type { SiteLocale } from '@/lib/locale'
import 'leaflet/dist/leaflet.css'
import './location-tiles.css'

type LocationTilesProps = {
  locale: SiteLocale
  location: string
  preview?: boolean
}

export function LocationTiles({ locale, location, preview = false }: LocationTilesProps) {
  const holder = useRef<HTMLSpanElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed) return

    let map: import('leaflet').Map | undefined
    let cancelled = false
    const fail = () => {
      // Leaflet still needs its map while dispatching tile events. Dispose in cleanup.
      if (!cancelled) setFailed(true)
    }

    // Leaflet needs the browser. Keep it and all tile requests off the initial page load.
    import('leaflet').then(L => {
      if (cancelled || !holder.current) return
      map = L.map(holder.current, {
        center: CENTRE,
        zoom: preview ? PREVIEW_ZOOM : MAP_ZOOM,
        attributionControl: false,
        zoomControl: !preview,
        dragging: !preview,
        scrollWheelZoom: !preview,
        doubleClickZoom: !preview,
        boxZoom: !preview,
        keyboard: !preview,
        touchZoom: !preview,
      })

      const tiles = L.tileLayer(TILE_URL, { maxZoom: 19 })
      let loaded = false
      tiles.on('tileload', () => { loaded = true })
      tiles.once('load', () => {
        if (!loaded) fail()
      })
      tiles.addTo(map)

      const pin = L.divIcon({ className: 'location-pin', iconSize: [24, 24], iconAnchor: [12, 28] })
      L.marker(CENTRE, { icon: pin, interactive: false, keyboard: false }).addTo(map)
    }).catch(fail)

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [failed, preview])

  const fr = locale === 'fr'
  return (
    <span className={`location-tiles ${preview ? 'location-tiles--preview' : ''}`}>
      {failed ? (
        <span className="m-auto px-4 text-center text-sm text-text-secondary" role="status">
          {fr ? `Carte de ${location} indisponible.` : `Map of ${location} unavailable.`}
        </span>
      ) : (
        <>
          <span ref={holder} className="block size-full" aria-hidden={preview || undefined} />
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="location-credits"
          >
            {fr ? '© contributeurs OpenStreetMap' : '© OpenStreetMap contributors'}
          </a>
        </>
      )}
    </span>
  )
}
