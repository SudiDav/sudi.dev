import * as THREE from 'three'

export type Turn = {
  /** Turn to the side, in radians. */
  yaw: number
  /** Tilt towards the viewer, in radians. */
  pitch: number
}

const FULL_TURN = Math.PI * 2
const HALF_TURN = Math.PI
/** Tilt that shows the system from almost straight above, in radians. */
const HIGHEST_VIEW = -0.7
/** Tilt that shows the system from almost level with it, in radians. */
const LOWEST_VIEW = 0.4
/** Share of the remaining turn covered in one frame. */
const EASE = 0.16
/** Remaining turn too small to see, in radians. */
const SETTLED = 0.0005

export class HandTurn {
  private readonly wanted: Turn = { yaw: 0, pitch: 0 }
  private readonly shown: Turn = { yaw: 0, pitch: 0 }
  private readonly fromCentre = new THREE.Vector3()
  private readonly direction = new THREE.Spherical()
  /** How much of the turn reaches the camera, from 0 to 1. */
  private share = 1

  turnBy({ yaw, pitch }: Turn) {
    this.wanted.yaw += yaw
    if (this.share < 1) this.wanted.yaw = Math.min(HALF_TURN, Math.max(-HALF_TURN, this.wanted.yaw))
    this.wanted.pitch = Math.min(LOWEST_VIEW, Math.max(HIGHEST_VIEW, this.wanted.pitch + pitch))
  }

  reset() {
    this.wanted.yaw = 0
    this.wanted.pitch = 0
  }

  follow() {
    this.shown.yaw += (this.wanted.yaw - this.shown.yaw) * EASE
    this.shown.pitch += (this.wanted.pitch - this.shown.pitch) * EASE
  }

  isSettled(): boolean {
    const remaining = Math.abs(this.wanted.yaw - this.shown.yaw) + Math.abs(this.wanted.pitch - this.shown.pitch)
    return remaining < SETTLED
  }

  moveAround(camera: THREE.Vector3, centre: THREE.Vector3, share: number) {
    this.share = share
    if (share === 1) this.forgetFullTurns()
    this.direction.setFromVector3(this.fromCentre.copy(camera).sub(centre))
    this.direction.theta += this.shown.yaw * share
    this.direction.phi += this.shown.pitch * share
    camera.setFromSpherical(this.direction).add(centre)
  }

  private forgetFullTurns() {
    const fullTurns = Math.round(this.wanted.yaw / FULL_TURN) * FULL_TURN
    this.wanted.yaw -= fullTurns
    this.shown.yaw -= fullTurns
  }
}
