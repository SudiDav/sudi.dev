import * as THREE from 'three'
import { SYMBOL_HEIGHT, SYMBOL_RADIUS } from './camera-path'
import { between, mix, smooth } from './easing'
import type { UniverseModel } from './universe-model'

type SymbolState = {
  /** How directly the camera faces the symbol, from 0 to 1. */
  facing: number
  /** How far the symbol has opened, from 0 to 1. */
  opened: number
  /** Running time of the animation, in seconds. */
  elapsed: number
  /** Eased pointer place, from -1 to 1 on each axis. */
  pointer: { x: number; y: number }
}

type SculptedPose = { object: THREE.Object3D; position: THREE.Vector3; quaternion: THREE.Quaternion }

const UPRIGHT = new THREE.Quaternion()
const FRONT = new THREE.Vector3(0, 0, 1)

export class SymbolMotion {
  private readonly model: UniverseModel
  private readonly sculpted: SculptedPose[]
  private readonly face = new THREE.Plane()
  private readonly sight = new THREE.Line3()

  constructor(model: UniverseModel) {
    this.model = model
    const { spin, halves } = model.pieces
    this.sculpted = [spin, ...halves].map((object) => ({
      object,
      position: object.position.clone(),
      quaternion: object.quaternion.clone(),
    }))
  }

  restoreSculptedPose() {
    for (const { object, position, quaternion } of this.sculpted) {
      object.position.copy(position)
      object.quaternion.copy(quaternion)
    }
  }

  rememberSculptedPose() {
    for (const { object, position, quaternion } of this.sculpted) {
      position.copy(object.position)
      quaternion.copy(object.quaternion)
    }
  }

  open(state: SymbolState) {
    this.turn(state)
    const { spin, halves } = this.model.pieces
    spin.quaternion.slerp(UPRIGHT, state.facing)
    halves.forEach((half) => half.position.multiplyScalar(1 - state.facing))
    this.fadeSeeds(1 - smooth(between(state.opened, 0.45, 0.85)))
  }

  hides(place: THREE.Vector3, camera: THREE.Vector3): boolean {
    const { position, quaternion } = this.model.symbol
    const centre = position.clone()
    this.face.setFromNormalAndCoplanarPoint(FRONT.clone().applyQuaternion(quaternion), centre)
    const crossing = this.face.intersectLine(this.sight.set(camera, place), new THREE.Vector3())
    return crossing !== null && crossing.distanceTo(centre) < SYMBOL_RADIUS
  }

  private fadeSeeds(shown: number) {
    for (const { object, skins } of this.model.pieces.seeds) {
      object.visible = shown > 0
      skins.forEach((skin) => {
        skin.transparent = shown < 1
        skin.opacity = shown
      })
    }
  }

  private turn({ facing, opened, elapsed, pointer }: SymbolState) {
    const { symbol } = this.model
    const sweep = Math.sin(Math.PI * opened)
    const drift = 1 - smooth(between(opened, 0.6, 0.9))
    const facingTilt = sweep * -0.26 + pointer.y * 0.03 + Math.sin(elapsed * 0.5) * 0.012 * drift
    const facingTurn = sweep * 0.5 + pointer.x * 0.035 + Math.cos(elapsed * 0.4) * 0.016 * drift
    symbol.rotation.set(
      mix(-0.55 + pointer.y * 0.12, facingTilt, facing),
      mix(0.48 + pointer.x * 0.16, facingTurn, facing),
      0,
    )
    symbol.position.y = SYMBOL_HEIGHT + Math.sin(elapsed * 1.3) * 0.22 * (1 - facing)
  }
}
