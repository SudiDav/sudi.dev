import * as THREE from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { LOGO_HEIGHT, PLANET_HEIGHT } from './camera-path'
import { PLANETS, type PlanetId } from './planets'

type Star = THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>
type PlanetModel = {
  id: PlanetId
  object: THREE.Object3D
  skins: THREE.MeshStandardMaterial[]
  /** Radius in model units. */
  radius: number
}

const STAR_TINTS = ['#DDE6F4', '#AFC2E3', '#849AC2', '#DAC2A6', '#C4A5BA', '#B4ADE0']
/** Size of one star in each cloud, in model units. */
const STAR_SIZES = { Galaxy: 0.14, Starfield: 0.4, FarGalaxies: 0.18 }

/** Colour of the upper part of the S on the pale sky. */
const PORCELAIN_BY_DAY = '#8FA9D6'

export type UniverseModel = ReturnType<typeof buildUniverse>

function softDot(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

function starTint(index: number): string {
  const scattered = (index * 2654435761) >>> 0
  const isWarm = scattered % 23 < 3
  return STAR_TINTS[isWarm ? 3 + (scattered % 3) : scattered % 3]
}

function lightStars(cloud: THREE.Points, size: number, dot: THREE.Texture): Star {
  const count = cloud.geometry.getAttribute('position').count
  const colours = new Float32Array(count * 3)
  const colour = new THREE.Color()
  for (let index = 0; index < count; index++) colour.set(starTint(index)).toArray(colours, index * 3)
  cloud.geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))

  const plain = cloud.material as THREE.Material
  plain.dispose()
  cloud.material = new THREE.PointsMaterial({
    size, map: dot, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false,
  })
  return cloud as Star
}

function giveOwnSkins(object: THREE.Object3D): THREE.MeshStandardMaterial[] {
  const skins: THREE.MeshStandardMaterial[] = []
  object.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.material = (part.material as THREE.MeshStandardMaterial).clone()
    skins.push(part.material)
  })
  return skins
}

function skinsNamed(object: THREE.Object3D, names: string[]): THREE.MeshStandardMaterial[] {
  const skins = new Set<THREE.MeshStandardMaterial>()
  object.traverse((part) => {
    if (part instanceof THREE.Mesh && names.includes(part.material.name)) skins.add(part.material)
  })
  return [...skins]
}

function placePlanet(id: PlanetId, [x, z]: [number, number], object: THREE.Object3D): PlanetModel {
  const skins = giveOwnSkins(object)
  for (const skin of skins) {
    skin.roughness = 0.38
    skin.envMapIntensity = 0.45
  }
  object.position.set(x, PLANET_HEIGHT, z)
  const radius = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3()).y / 2
  return { id, object, skins, radius }
}

function haloBehind(logo: THREE.Object3D, dot: THREE.Texture): THREE.Sprite {
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: dot, color: '#AAC3FF', opacity: 0.24, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  halo.position.z = -0.4
  halo.scale.setScalar(3.3)
  logo.add(halo)
  return halo
}

export function buildUniverse(cosmos: GLTF) {
  const root = new THREE.Group()
  const symbol = new THREE.Group()
  const dot = softDot()
  const part = (name: string) => {
    const found = cosmos.scene.getObjectByName(name)
    if (!found) throw new Error(`cosmos.glb is missing ${name}`)
    return found
  }
  const pieces = {
    spin: part('YinYangSpin'),
    halves: [part('Yin'), part('Yang')],
    seeds: [part('SeedYin'), part('SeedYang')].map((object) => ({ object, skins: giveOwnSkins(object) })),
  }
  const stars = Object.entries(STAR_SIZES).map(([name, size]) => lightStars(part(name) as THREE.Points, size, dot))
  const planets = PLANETS.map(({ id, place }) => placePlanet(id, place, part(`Planet_${id}`)))
  const logo = part('Logo')
  const darkHalf = skinsNamed(pieces.halves[0], ['Yin', 'YinInlay']).map((skin) => ({ skin, polished: skin.roughness }))
  const porcelain = skinsNamed(logo, ['LogoPorcelain']).map((skin) => ({ skin, night: skin.color.clone() }))
  const halo = haloBehind(logo, dot)

  logo.position.set(0, LOGO_HEIGHT, 0)
  symbol.add(part('YinYang'))
  root.add(symbol, logo, part('OrbitTraces'), ...stars, ...planets.map(({ object }) => object))
  return { root, symbol, pieces, darkHalf, logo, porcelain, halo, stars, planets, dot }
}

export function paintUniverse({ planets, stars, halo, porcelain }: UniverseModel, light: boolean) {
  const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending
  planets.forEach(({ skins }, index) => {
    const { day, night } = PLANETS[index].colour
    skins.forEach((skin) => skin.color.set(light ? day : night))
  })
  porcelain.forEach(({ skin, night }) => skin.color.set(light ? PORCELAIN_BY_DAY : night))
  for (const { material } of stars) {
    material.color.set(light ? '#3F62A0' : '#FFFFFF')
    material.opacity = light ? 0.5 : 0.64
    material.blending = blending
    material.needsUpdate = true
  }
  halo.visible = !light
}

export function disposeUniverse({ root, dot }: UniverseModel) {
  root.traverse((part) => {
    if (part instanceof THREE.Mesh || part instanceof THREE.Points || part instanceof THREE.Line || part instanceof THREE.Sprite) {
      part.geometry.dispose()
      for (const material of [part.material].flat()) material.dispose()
    }
  })
  dot.dispose()
}
