/** Public city centre of Lubumbashi, shared by the preview, dialog and external link. */
export const CENTRE: [number, number] = [-11.6647, 27.4794]
export const PREVIEW_ZOOM = 11
export const MAP_ZOOM = 12
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

const [lat, lng] = CENTRE
export const MAP_URL = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${MAP_ZOOM}/${lat}/${lng}`
