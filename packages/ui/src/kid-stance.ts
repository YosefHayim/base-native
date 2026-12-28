import { mix, mixPoints, readTrack } from './scene-motion'
import { findNeck, findShoulder, type KidPose } from './skeleton-kid'
import type { Point } from './spread-outlines'

interface StanceFoot extends Point {
  toeAngle: number
}

// How the kid holds itself. All places are measured from its pelvis, for a kid
// of scale 1.
export interface KidStance {
  lean: number
  headTilt: number
  torsoShare: number
  leftHand: Point
  rightHand: Point
  leftFoot: StanceFoot
  rightFoot: StanceFoot
  look: Point
  eyesOpen: number
  mouthOpen: number
  hairLift: number
}

interface KeyStance {
  second: number
  stance: KidStance
  // How the kid moves towards this stance.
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
    leftFoot: mixFeet(start.leftFoot, end.leftFoot, share),
    rightFoot: mixFeet(start.rightFoot, end.rightFoot, share),
    look: mixPoints(start.look, end.look, share),
    eyesOpen: mix(start.eyesOpen, end.eyesOpen, share),
    mouthOpen: mix(start.mouthOpen, end.mouthOpen, share),
    hairLift: mix(start.hairLift, end.hairLift, share),
  }
}

function mixFeet(
  start: StanceFoot,
  end: StanceFoot,
  share: number,
): StanceFoot {
  return {
    ...mixPoints(start, end, share),
    toeAngle: mix(start.toeAngle, end.toeAngle, share),
  }
}

export function placeFromPelvis(
  { pelvis, scale }: KidPlace,
  { x, y }: Point,
): Point {
  return { x: pelvis.x + x * scale, y: pelvis.y + y * scale }
}

export function placeKid(stance: KidStance, place: KidPlace): KidPose {
  const { pelvis, scale } = place
  const body = { lean: stance.lean, scale, torsoShare: stance.torsoShare }
  const neck = findNeck(pelvis, body)

  return {
    ...body,
    pelvis,
    neck,
    headTilt: stance.headTilt,
    leftShoulder: findShoulder(neck, body, -1),
    rightShoulder: findShoulder(neck, body, 1),
    leftHand: placeFromPelvis(place, stance.leftHand),
    rightHand: placeFromPelvis(place, stance.rightHand),
    leftFoot: {
      ...placeFromPelvis(place, stance.leftFoot),
      toeAngle: stance.leftFoot.toeAngle,
    },
    rightFoot: {
      ...placeFromPelvis(place, stance.rightFoot),
      toeAngle: stance.rightFoot.toeAngle,
    },
    lowestY: Number.MAX_SAFE_INTEGER,
    clipHalfWidth: Number.MAX_SAFE_INTEGER,
    isInTheAir: true,
    look: stance.look,
    eyesOpen: stance.eyesOpen,
    mouthOpen: stance.mouthOpen,
    hairLift: stance.hairLift,
    isHandOpen: false,
    handSize: 1,
  }
}
