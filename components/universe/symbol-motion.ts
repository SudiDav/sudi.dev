import * as THREE from 'three'
import { SYMBOL_HEIGHT } from './camera-path'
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

type SculptedPose = { object: THREE.Object3D; position: THREE.Vector3; quaternion: THREE.Quaternion; scale: THREE.Vector3 }

const UPRIGHT = new THREE.Quaternion()
const SMALLEST_SCALE = 0.0001

export class SymbolMotion {
  private readonly model: UniverseModel
  private readonly sculpted: SculptedPose[]

  constructor(model: UniverseModel) {
    this.model = model
    const { spin, halves, seeds } = model.pieces
    this.sculpted = [spin, ...halves, ...seeds].map((object) => ({
      object,
      position: object.position.clone(),
      quaternion: object.quaternion.clone(),
      scale: object.scale.clone(),
    }))
  }

  restoreSculptedPose() {
    for (const { object, position, quaternion, scale } of this.sculpted) {
      object.position.copy(position)
      object.quaternion.copy(quaternion)
      object.scale.copy(scale)
    }
  }

  rememberSculptedPose() {
    for (const { object, position, quaternion, scale } of this.sculpted) {
      position.copy(object.position)
      quaternion.copy(object.quaternion)
      scale.copy(object.scale)
    }
  }

  open(state: SymbolState) {
    this.turn(state)
    const { spin, halves, seeds } = this.model.pieces
    const seedScale = Math.max(SMALLEST_SCALE, 1 - smooth(between(state.opened, 0.45, 0.85)))
    spin.quaternion.slerp(UPRIGHT, state.facing)
    halves.forEach((half) => half.position.multiplyScalar(1 - state.facing))
    seeds.forEach((seed) => seed.scale.multiplyScalar(seedScale))
  }

  private turn({ facing, opened, elapsed, pointer }: SymbolState) {
    const { symbol } = this.model
    const sweep = Math.sin(Math.PI * opened)
    const facingTilt = sweep * -0.26 + pointer.y * 0.03 + Math.sin(elapsed * 0.5) * 0.012
    const facingTurn = sweep * 0.5 + pointer.x * 0.035 + Math.cos(elapsed * 0.4) * 0.016
    symbol.rotation.set(
      mix(-0.55 + pointer.y * 0.12, facingTilt, facing),
      mix(0.48 + pointer.x * 0.16, facingTurn, facing),
      0,
    )
    symbol.position.y = SYMBOL_HEIGHT + Math.sin(elapsed * 1.3) * 0.22 * (1 - facing)
  }
}
