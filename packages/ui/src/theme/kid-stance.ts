import { mix, mixPoints, readTrack } from './scene-motion'
import { findNeck } from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { StickPose } from './stick-figure'

// How a stick figure holds itself. All places are measured from its pelvis, for a
// figure of scale 1.
export interface KidStance {
  lean: number
  headTilt: number
  torsoShare: number
  leftHand: Point
  rightHand: Point
  leftFoot: Point
  rightFoot: Point
}

interface KeyStance {
  second: number
  stance: KidStance
  // How the figure moves towards this stance.
  pace?: 'even' | 'speed-up' | 'slow-down' | 'smooth' | 'overshoot'
}

export interface KidPlace {
  pelvis: Point
  scale: number
}

export type StanceStory = readonly [KeyStance, ...KeyStance[]]

export function readStance(story: StanceStory, seconds: number): KidStance {
  let [previous] = story

  for (const next of story) {
    const { second, pace = 'smooth' } = next

    if (seconds < second) {
      const share = readTrack(
        [
          [previous.second, 0],
          [second, 1, pace],
        ],
        seconds,
      )

      return mixStances(previous.stance, next.stance, share)
    }

    previous = next
  }

  return previous.stance
}

function mixStances(
  start: KidStance,
  end: KidStance,
  share: number,
): KidStance {
  return {
    lean: mix(start.lean, end.lean, share),
    headTilt: mix(start.headTilt, end.headTilt, share),
    torsoShare: mix(start.torsoShare, end.torsoShare, share),
    leftHand: mixPoints(start.leftHand, end.leftHand, share),
    rightHand: mixPoints(start.rightHand, end.rightHand, share),
    leftFoot: mixPoints(start.leftFoot, end.leftFoot, share),
    rightFoot: mixPoints(start.rightFoot, end.rightFoot, share),
  }
}

export function placeFromPelvis(
  { pelvis, scale }: KidPlace,
  { x, y }: Point,
): Point {
  return { x: pelvis.x + x * scale, y: pelvis.y + y * scale }
}

export function placeKid(stance: KidStance, place: KidPlace): StickPose {
  const { pelvis, scale } = place
  const { lean, headTilt, torsoShare } = stance

  return {
    scale,
    lean,
    headTilt,
    pelvis,
    neck: findNeck(pelvis, { lean, scale, torsoShare }),
    leftHand: placeFromPelvis(place, stance.leftHand),
    rightHand: placeFromPelvis(place, stance.rightHand),
    leftFoot: placeFromPelvis(place, stance.leftFoot),
    rightFoot: placeFromPelvis(place, stance.rightFoot),
  }
}
