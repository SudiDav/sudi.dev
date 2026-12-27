import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { cameraPose, fieldOfView, LAST_STOP, PLANET_HEIGHT, type CameraPose, type UniverseView } from './camera-path'
import { between, mix, smooth } from './easing'
import { HandTurn, type Turn } from './hand-turn'
import type { PlanetId } from './planets'
import { SymbolMotion } from './symbol-motion'
import { buildUniverse, disposeUniverse, paintUniverse, type UniverseModel } from './universe-model'

export type PlanetOnScreen = {
  id: PlanetId
  /** Distance from the left edge of the canvas, in pixels. */
  x: number
  /** Distance from the top edge of the canvas, in pixels. */
  y: number
  /** Radius of the planet, in pixels. */
  radius: number
  /** True while the symbol stands in front of the planet. */
  hidden: boolean
}

type Events = { onFrame: (planets: PlanetOnScreen[]) => void; onUnavailable: () => void }

/** Longest step between two frames, in seconds. */
const LONGEST_STEP = 0.1
/** Length of the entrance, in seconds. */
const ENTRANCE = 1.7
const SMALLEST_SCALE = 0.0001
/** Strength of the reflections of the room. */
const REFLECTIONS = 0.7
/** Look of the dark half when the camera faces it, so no light washes it out. */
const MATT = { roughness: 1, reflections: 0.15 }
/** Place of Reality in the list; it stands between the camera and the S. */
const REALITY = 4
/** Place of Energy in the list; it stands between the camera and Emotion. */
const ENERGY = 1

export function canDrawUniverse(): boolean {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

export function loadCosmos(): Promise<GLTF> {
  return new GLTFLoader().loadAsync('/models/cosmos.glb')
}

function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  return renderer
}

function addLights(scene: THREE.Scene) {
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.15)
  const rim = new THREE.DirectionalLight(0xa5bbeb, 2.25)
  sun.position.set(-5, 12, 8)
  rim.position.set(4, 6, -8)
  scene.add(new THREE.AmbientLight(0xffffff, 0.8), sun, rim)
}

function addReflections(scene: THREE.Scene, renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const generator = new THREE.PMREMGenerator(renderer)
  const studio = new RoomEnvironment()
  const reflections = generator.fromScene(studio, 0.04)
  studio.dispose()
  generator.dispose()
  scene.environment = reflections.texture
  scene.environmentIntensity = REFLECTIONS
  return reflections
}

export class UniverseEngine {
  private readonly canvas: HTMLCanvasElement
  private readonly events: Events
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120)
  private readonly model: UniverseModel
  private readonly mixer: THREE.AnimationMixer
  private readonly symbolMotion: SymbolMotion
  private readonly reflections: THREE.WebGLRenderTarget
  private readonly sizeObserver: ResizeObserver
  private readonly pointer = { x: 0, y: 0 }
  private readonly easedPointer = { x: 0, y: 0 }
  private readonly handTurn = new HandTurn()
  private size = { width: 1, height: 1 }
  private view: UniverseView | null = null
  private paused = false
  private frame = 0
  /** Time of the previous frame, in milliseconds. */
  private previous = 0
  /** Running time of the animation, in seconds. */
  private elapsed = 0
  /** How much of the entrance has played, from 0 to 1. */
  private entrance = 0

  constructor(canvas: HTMLCanvasElement, cosmos: GLTF, events: Events) {
    this.canvas = canvas
    this.events = events
    this.model = buildUniverse(cosmos)
    this.renderer = createRenderer(canvas)
    this.scene.add(this.model.root)
    addLights(this.scene)
    this.reflections = addReflections(this.scene, this.renderer)
    this.model.darkHalf.forEach(({ skin }) => (skin.envMap = this.reflections.texture))
    this.symbolMotion = new SymbolMotion(this.model)
    this.mixer = new THREE.AnimationMixer(this.model.root)
    cosmos.animations.forEach((clip) => this.mixer.clipAction(clip).play())
    this.sizeObserver = new ResizeObserver(this.resize)
    this.sizeObserver.observe(canvas)
    canvas.addEventListener('webglcontextlost', this.contextLost)
    window.addEventListener('pointermove', this.followPointer, { passive: true })
    this.resize()
  }

  show(view: UniverseView | null) {
    if (view && !this.view) this.previous = 0
    this.view = view
    this.requestFrame()
  }

  setLight(light: boolean) {
    paintUniverse(this.model, light)
    this.renderer.toneMappingExposure = light ? 1.08 : 0.9
    this.requestFrame()
  }

  turnBy(turn: Turn) {
    this.handTurn.turnBy(turn)
    this.requestFrame()
  }

  resetTurn() {
    this.handTurn.reset()
    this.requestFrame()
  }

  setPaused(paused: boolean) {
    this.paused = paused
    this.previous = 0
    if (paused) this.entrance = 1
    this.requestFrame()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.view = null
    this.sizeObserver.disconnect()
    this.canvas.removeEventListener('webglcontextlost', this.contextLost)
    window.removeEventListener('pointermove', this.followPointer)
    this.mixer.stopAllAction()
    disposeUniverse(this.model)
    this.reflections.dispose()
    this.renderer.dispose()
  }

  private requestFrame() {
    if (this.view && !this.frame) this.frame = requestAnimationFrame(this.drawFrame)
  }

  private readonly drawFrame = (now: number) => {
    this.frame = 0
    if (!this.view) return
    this.advance(now)
    this.enter()
    const pose = cameraPose(this.view, this.size)
    this.movePlanets(this.view)
    this.moveCamera(pose, this.view.shift)
    this.symbolMotion.open({
      facing: pose.facing,
      opened: this.view.scene === 'opening' ? this.view.opened : 0,
      elapsed: this.elapsed,
      pointer: this.easedPointer,
    })
    this.dimGlare(pose.facing)
    this.renderer.render(this.scene, this.camera)
    this.events.onFrame(this.locatePlanets())
    if (!this.paused || !this.handTurn.isSettled()) this.requestFrame()
  }

  private enter() {
    const eased = 1 - (1 - this.entrance) ** 4
    this.model.root.scale.setScalar(mix(0.72, 1, eased))
    this.canvas.style.opacity = String(Math.min(1, eased * 1.4))
  }

  private advance(now: number) {
    const sinceLast = this.previous ? Math.min((now - this.previous) / 1000, LONGEST_STEP) : 0
    const step = this.paused ? 0 : sinceLast
    this.previous = now
    this.elapsed += step
    this.handTurn.follow()
    this.entrance = Math.min(1, this.entrance + step / ENTRANCE)
    this.symbolMotion.restoreSculptedPose()
    this.mixer.update(step)
    this.symbolMotion.rememberSculptedPose()
    if (this.paused) return
    this.easedPointer.x += (this.pointer.x - this.easedPointer.x) * 0.05
    this.easedPointer.y += (this.pointer.y - this.easedPointer.y) * 0.05
  }

  private dimGlare(facing: number) {
    const matt = smooth(between(facing, 0, 0.4))
    for (const { skin, polished } of this.model.darkHalf) {
      skin.roughness = mix(polished, MATT.roughness, matt)
      skin.envMapIntensity = mix(REFLECTIONS, MATT.reflections, matt)
    }
  }

  private movePlanets(view: UniverseView) {
    this.model.planets.forEach(({ object }, index) => {
      object.rotation.y = this.elapsed * 0.7
      object.position.y = PLANET_HEIGHT + Math.sin(this.elapsed * 1.5 + index) * 0.1
      object.scale.setScalar(1)
    })
    if (view.scene === 'opening') {
      const realityScale = 1 - smooth(between(view.travel, 0.2, 0.7))
      this.model.planets[REALITY].object.scale.setScalar(Math.max(SMALLEST_SCALE, realityScale))
      return
    }
    const fromEmotion = Math.abs(view.progress * LAST_STOP - 1)
    const energyScale = smooth(between(fromEmotion * 1.5 - 0.3))
    this.model.planets[ENERGY].object.scale.setScalar(Math.max(SMALLEST_SCALE, energyScale))
  }

  private moveCamera({ position, target, facing }: CameraPose, [shiftX, shiftY]: [number, number]) {
    const { width, height } = this.size
    const sway = 1 - facing
    this.camera.position.set(...position)
    this.camera.position.x += this.easedPointer.x * 0.5 * sway
    this.camera.position.y -= this.easedPointer.y * 0.35 * sway
    const centre = new THREE.Vector3(...target)
    if (this.view?.scene === 'opening') this.handTurn.moveAround(this.camera.position, centre, sway)
    this.camera.lookAt(centre)
    this.camera.setViewOffset(width, height, -shiftX * width, -shiftY * height, width, height)
    this.model.logo.rotation.y = Math.atan2(this.camera.position.x, this.camera.position.z)
  }

  private locatePlanets(): PlanetOnScreen[] {
    const { width, height } = this.size
    const place = new THREE.Vector3()
    const pixelsPerUnit = height / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    return this.model.planets.map(({ id, object, radius }) => {
      const distance = object.getWorldPosition(place).distanceTo(this.camera.position)
      const hidden = this.symbolMotion.hides(place, this.camera.position)
      place.project(this.camera)
      return {
        id,
        x: ((place.x + 1) / 2) * width,
        y: ((1 - place.y) / 2) * height,
        radius: (radius * pixelsPerUnit) / distance,
        hidden,
      }
    })
  }

  private readonly resize = () => {
    this.size = { width: this.canvas.clientWidth || 1, height: this.canvas.clientHeight || 1 }
    this.renderer.setSize(this.size.width, this.size.height, false)
    this.camera.aspect = this.size.width / this.size.height
    this.camera.fov = fieldOfView(this.size)
    this.camera.updateProjectionMatrix()
    this.requestFrame()
  }

  private readonly followPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    this.pointer.y = (event.clientY / window.innerHeight) * 2 - 1
  }

  private readonly contextLost = (event: Event) => {
    event.preventDefault()
    this.events.onUnavailable()
  }
}
