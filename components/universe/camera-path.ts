import { between, mix, smooth } from './easing'
import { PLANETS } from './planets'

type Point = [number, number, number]
type Size = { width: number; height: number }

type OpeningView = {
  scene: 'opening'
  /** How far the camera has come to face the symbol, from 0 to 1. */
  travel: number
  /** How far the symbol has opened, from 0 to 1. */
  opened: number
  /** Radius the symbol should have on screen, in pixels. */
  radius: number
  /** How many times farther than on a wide screen the camera starts. */
  stepBack: number
  /** Offset of the scene as a share of the canvas width and height. */
  shift: [number, number]
}

type OrbitView = {
  scene: 'orbit'
  /** Place along the visit, from the first stop at 0 to the last at 1. */
  progress: number
  /** Offset of the scene as a share of the canvas width and height. */
  shift: [number, number]
}

export type UniverseView = OpeningView | OrbitView

export type CameraPose = {
  position: Point
  target: Point
  /** How directly the camera faces the symbol, from 0 to 1. */
  facing: number
}

type Stop = {
  /** Direction around the centre, in radians. */
  angle: number
  distance: number
  height: number
  target: Point
}

/** Height of the symbol's centre, in model units. */
export const SYMBOL_HEIGHT = 3.2
/** Height of the S's centre, in model units. */
export const LOGO_HEIGHT = -0.75
/** Height of the planets' centres, in model units. */
export const PLANET_HEIGHT = 0.7

const DEGREE = Math.PI / 180
/** Radius of the sculpted symbol, in model units. */
export const SYMBOL_RADIUS = 2.16
/** Directions the camera takes for each planet, in degrees. */
const VISIT_ANGLES = [-69, -85, -201, -263, -346]

const STOPS: Stop[] = [
  { angle: -30 * DEGREE, distance: 17, height: 8.5, target: [0, 0.6, 0] },
  ...PLANETS.map(({ place: [x, z] }, index): Stop => ({
    angle: VISIT_ANGLES[index] * DEGREE,
    distance: Math.hypot(x, z) + 3.1,
    height: 1.5,
    target: [x, 0.72, z],
  })),
  { angle: -360 * DEGREE, distance: 6.2, height: -0.1, target: [0, LOGO_HEIGHT, 0] },
]

export const LAST_STOP = STOPS.length - 1

function isTall({ width, height }: Size): boolean {
  return width < height
}

export function fieldOfView(size: Size): number {
  return isTall(size) ? 48 : 36
}

function placeAround(angle: number, distance: number, height: number): Point {
  return [Math.sin(angle) * distance, height, Math.cos(angle) * distance]
}

function openingPose({ travel, radius, stepBack }: OpeningView, size: Size): CameraPose {
  const facing = smooth(between(travel))
  const halfView = Math.tan((fieldOfView(size) * DEGREE) / 2)
  const closeDistance = SYMBOL_RADIUS / ((radius / (size.height / 2)) * halfView)

  return {
    position: placeAround(
      mix(39.8 * DEGREE, 0, facing),
      mix(15.6 * stepBack, closeDistance, facing),
      mix(10 * stepBack, SYMBOL_HEIGHT, facing),
    ),
    target: [0, mix(1.1, SYMBOL_HEIGHT, facing), 0],
    facing,
  }
}

function orbitPose({ progress }: OrbitView, size: Size): CameraPose {
  const along = between(progress) * LAST_STOP
  const index = Math.min(LAST_STOP - 1, Math.floor(along))
  const amount = smooth(between(along - index, 0.18, 0.82))
  const [from, to] = [STOPS[index], STOPS[index + 1]]
  const stepBack = index === 0 && isTall(size) ? mix(1.25, 1, amount) : 1

  return {
    position: placeAround(
      mix(from.angle, to.angle, amount),
      mix(from.distance, to.distance, amount) * stepBack,
      mix(from.height, to.height, amount),
    ),
    target: [0, 1, 2].map((axis) => mix(from.target[axis], to.target[axis], amount)) as Point,
    facing: 0,
  }
}

export function cameraPose(view: UniverseView, size: Size): CameraPose {
  return view.scene === 'opening' ? openingPose(view, size) : orbitPose(view, size)
}
