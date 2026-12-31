import { RADIANS_IN_DEGREE } from '../motion/angles'
import { type MoonPlace, placeOnMoon } from './moon-bed'
import { moveAlongAngle } from './scene-motion'
import { findNeck } from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { StickPose } from './stick-figure'

// The figure on the moon. All places are measured from the middle of the moon.
export interface LyingKid {
  leftHand: Point
  rightHand: Point
  // In degrees, away from the pillow.
  headLift: number
  backLift: number
  // Where the hanging foot swings to, in degrees.
  footSwing: number
}

// He lies in the hollow of the moon, so his back is as round as the moon.
const PELVIS = { x: 15.6, y: 9.8 }
const BACK_LEAN = 77
const BACK_BEND = { x: -1, y: 3.4 }
const HEAD_LEAN = -28

// One foot stands on the moon. The other leg lies across its knee and swings.
const STANDING_FOOT = { x: 22.6, y: 2.6 }
const CROSSED_KNEE = { x: 17.5, y: -5 }
const SHIN = 11
const SHIN_LEAN = 66

export function lieDown(moon: MoonPlace, kid: LyingKid): StickPose {
  const { scale, rock } = moon
  const lean = (BACK_LEAN - kid.backLift - rock) * RADIANS_IN_DEGREE
  const pelvis = placeOnMoon(moon, PELVIS)

  const crossedKnee = placeOnMoon(moon, CROSSED_KNEE)
  const shinAngle = (SHIN_LEAN + kid.footSwing - rock) * RADIANS_IN_DEGREE

  return {
    scale,
    lean,
    backBend: BACK_BEND,
    headTilt: (HEAD_LEAN + kid.headLift + rock) * RADIANS_IN_DEGREE,
    pelvis,
    neck: findNeck(pelvis, { lean, scale, torsoShare: 1 }),
    leftHand: placeOnMoon(moon, kid.leftHand),
    rightHand: placeOnMoon(moon, kid.rightHand),
    leftFoot: placeOnMoon(moon, STANDING_FOOT),
    rightFoot: moveAlongAngle(crossedKnee, shinAngle, SHIN * scale),
  }
}
