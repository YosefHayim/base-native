import { findDrawingSize } from './figure-parts'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import {
  clamp,
  followCurve,
  mix,
  mixPoints,
  readShare,
  readTrack,
  shake,
  smoothen,
  type Track,
} from './scene-motion'
import { findNeck, findShoulder, type KidPose } from './skeleton-kid'
import { findBackpack } from './space-suit'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene'

interface EclipseStory {
  // Which way it pushes: 1 is to the right, -1 to the left.
  side: number
  // How far this way is turned, in degrees.
  pushTurn: number
  touchesAt: number
  letsGoAt: number
  // Here the safety line is tight, and pulls it back.
  lineIsTightAt: number
  goesBehindButtonAt: number
  end: number
  // How far it drifts back after the push.
  recoil: Point
  // The bend of its first flight, from the button to the moon.
  flightBend: Point
  // The moon on its way to the sun, or away from it. 0 is in front of the sun.
  moonAway: Track
  // Far away in space it's small.
  moonSize: Track
  // At 1 it's just as large as the button, and melts into it or grows out of it.
  moonIsButton: Track
  moonIsSolid: Track
  // Where the shadow is. 1 is the moment its edge crosses the button.
  shadowArrives: Track
  shadowLeaves: Track
  turn: Track
  poses: PoseMoment[]
  thrust: Track
  corona: Track
  visor: Track
  eyesOpen: Track
  mouthOpen: Track
}

// Everything is measured from the pelvis, as if it floated upright and pushed to
// the right.
interface FloatingPose {
  lean: number
  headTilt: number
  leftHand: Point
  rightHand: Point
  leftFoot: Point
  rightFoot: Point
}

type PoseMoment = [second: number, pose: FloatingPose]

export interface EclipseMoment {
  screen: SceneScreen
  isGettingDark: boolean
  seconds: number
  lookingOut: number
  clockSeconds: number
}

export interface EclipsePose {
  // The kid is drawn upright around 0, and placed as a whole.
  kid: KidPose
  place: Point
  turn: number
  side: number
  sun: Point
  moon: Point
  moonSize: number
  moonIsSolid: number
  thrust: number
  visor: number
  corona: number
  lineLength: number
  isBehindButton: boolean
  size: number
}

const FLOATING: FloatingPose = {
  lean: 0,
  headTilt: 0.05,
  leftHand: { x: -15, y: -17 },
  rightHand: { x: 16, y: -14 },
  leftFoot: { x: -7, y: 15 },
  rightFoot: { x: 7, y: 14 },
}

const PUSHING: FloatingPose = {
  lean: -0.7,
  headTilt: 0.05,
  leftHand: { x: 29.2, y: -19 },
  rightHand: { x: 29.5, y: -8 },
  leftFoot: { x: -15, y: 9 },
  rightFoot: { x: -9, y: 15.5 },
}

// Its knees come up before it pushes with all its strength.
const CROUCHING: FloatingPose = {
  ...PUSHING,
  leftFoot: { x: -9, y: 7 },
  rightFoot: { x: 1, y: 12 },
}

const LETTING_GO: FloatingPose = {
  lean: 0.12,
  headTilt: -0.12,
  leftHand: { x: 17, y: -18 },
  rightHand: { x: 23, y: -27 },
  leftFoot: { x: 1, y: 17 },
  rightFoot: { x: 13, y: 11 },
}

const KID_SCALE = 1.55
export const MOON_RADIUS = 23
const TO_RADIANS = Math.PI / 180

// Where the middle of the moon is while both hands are on it, from the pelvis.
const MOON_IN_HANDS = { x: 44.6, y: -13.5 }

export const COVERING_THE_SUN: EclipseStory = {
  side: 1,
  pushTurn: -20,
  touchesAt: 0.62,
  letsGoAt: 1.66,
  lineIsTightAt: 2.02,
  goesBehindButtonAt: 2.22,
  end: 2.5,
  recoil: { x: -30, y: 26 },
  flightBend: { x: -40, y: 118 },
  moonAway: [
    [0.62, 1],
    [0.76, 1.02, 'slow-down'],
    [1.62, 0, 'heavy'],
  ],
  moonSize: [
    [0.12, 0],
    [0.56, 1, 'slow-down'],
  ],
  moonIsButton: [
    [1.98, 0],
    [2.16, 1],
  ],
  moonIsSolid: [
    [2.16, 1],
    [2.26, 0],
  ],
  shadowArrives: [
    [0.72, 0],
    [1.6, 1, 'even'],
  ],
  shadowLeaves: [
    [1.6, 0],
    [1.94, 1, 'slow-down'],
  ],
  turn: [
    [0.04, -96],
    [0.62, -20],
    [1.64, -20],
    [2.02, -62, 'slow-down'],
    [2.4, 20],
  ],
  poses: [
    [0.3, FLOATING],
    [0.6, CROUCHING],
    [0.78, CROUCHING],
    [1.06, PUSHING],
    [1.64, PUSHING],
    [1.84, LETTING_GO],
    [2.08, LETTING_GO],
    [2.3, FLOATING],
  ],
  thrust: [
    [0.1, 0],
    [0.16, 0.7],
    [0.34, 0],
    [0.46, 0],
    [0.5, 0.4],
    [0.56, 0],
    [0.76, 0],
    [0.88, 1.2, 'slow-down'],
    [1.4, 1],
    [1.56, 0],
  ],
  corona: [
    [1.4, 0],
    [1.66, 1.12, 'slow-down'],
    [1.78, 1],
    [2.02, 0.9],
    [2.24, 0],
  ],
  visor: [[0, 0]],
  eyesOpen: [
    [0.62, 1],
    [0.7, 1.2],
    [0.86, 1],
    [0.94, 0.1, 'even'],
    [1.36, 0.1],
    [1.42, 1, 'even'],
    [1.7, 1.3],
    [2.1, 1.2],
    [2.16, 0.1, 'even'],
  ],
  mouthOpen: [
    [0.6, 0.1],
    [0.7, 0.6],
    [0.9, 0],
    [1.5, 0.2],
    [1.7, 1],
    [2.2, 0.5],
  ],
}

export const FREEING_THE_SUN: EclipseStory = {
  side: -1,
  pushTurn: 38,
  touchesAt: 0.5,
  letsGoAt: 1.16,
  lineIsTightAt: 1.8,
  goesBehindButtonAt: 1.84,
  end: 2.4,
  recoil: { x: 12, y: 58 },
  flightBend: { x: 96, y: 40 },
  moonAway: [
    [0.62, 0],
    [0.98, 0.03, 'speed-up'],
    [1.95, 1, 'speed-up'],
  ],
  moonSize: [
    [1.2, 1],
    [1.95, 0],
  ],
  moonIsButton: [
    [0.16, 1],
    [0.36, 0, 'slow-down'],
  ],
  moonIsSolid: [
    [0.06, 0],
    [0.18, 1],
  ],
  shadowArrives: [
    [0.92, 0],
    [1.3, 1, 'speed-up'],
  ],
  shadowLeaves: [
    [1.3, 0],
    [1.84, 1, 'even'],
  ],
  turn: [
    [0.04, -40],
    [0.5, 38],
    [1.14, 38],
    [1.8, -36, 'slow-down'],
    [2.3, 0],
  ],
  poses: [
    [0.28, FLOATING],
    [0.48, CROUCHING],
    [0.72, CROUCHING],
    [1.0, PUSHING],
    [1.16, PUSHING],
    [1.36, LETTING_GO],
    [1.8, FLOATING],
  ],
  thrust: [
    [0.1, 0],
    [0.16, 0.6],
    [0.3, 0],
    [0.6, 0],
    [0.72, 1, 'slow-down'],
    [1.02, 1.3],
    [1.16, 0],
  ],
  corona: [
    [0.94, 0],
    [1.12, 1.3, 'slow-down'],
    [1.5, 0.9],
    [1.95, 0],
  ],
  visor: [
    [1.02, 0],
    [1.14, 1, 'slow-down'],
    [1.84, 1],
    [1.96, 0],
  ],
  eyesOpen: [
    [0.62, 1],
    [0.7, 0.1, 'even'],
    [0.96, 0.1],
    [1.02, 1.3, 'even'],
    [1.12, 0.1, 'even'],
    [1.86, 0.1],
    [1.94, 1, 'even'],
  ],
  mouthOpen: [
    [0.6, 0.1],
    [0.7, 0],
    [1, 0.9],
    [1.2, 0.6],
    [2, 0.6],
  ],
}

export function pickEclipseStory(isGettingDark: boolean): EclipseStory {
  if (isGettingDark) {
    return COVERING_THE_SUN
  }

  return FREEING_THE_SUN
}

export function poseAstronaut(moment: EclipseMoment): EclipsePose {
  const { screen, isGettingDark, seconds } = moment
  const story = pickEclipseStory(isGettingDark)
  const size = findDrawingSize(screen)
  const sun = placeSun(screen, story, seconds)
  const moon = placeMoon({ screen, story, sun, seconds })
  const out = readOut(moment, story)
  const scale = mix(0.5, KID_SCALE * size, out)

  return {
    kid: poseKid(moment, story, scale),
    place: placeKid(moment, story, sun),
    turn: readTrack(story.turn, seconds) + readTug(story, seconds),
    side: story.side,
    sun,
    moon,
    moonSize: mix(
      readTrack(story.moonSize, seconds) * size,
      SCENE_BUTTON_RADIUS / MOON_RADIUS,
      readTrack(story.moonIsButton, seconds),
    ),
    moonIsSolid: readTrack(story.moonIsSolid, seconds),
    thrust: readTrack(story.thrust, seconds),
    visor: readTrack(story.visor, seconds),
    corona: readTrack(story.corona, seconds),
    lineLength: readLineLength(moment, story, sun),
    isBehindButton: seconds < 0.26 || seconds > story.goesBehindButtonAt,
    size,
  }
}

// From a point near the upright kid to its place on the screen.
export function placeOnScreen(
  { place, turn, side }: Pick<EclipsePose, 'place' | 'turn' | 'side'>,
  point: Point,
): Point {
  return addPoints(place, turnAround({ x: point.x * side, y: point.y }, turn))
}

export function findPushDirection({ side, pushTurn }: EclipseStory): Point {
  return turnAround({ x: side, y: 0 }, pushTurn)
}

// The sun floats to a place where the kid has room, and home again.
function placeSun(
  { button, width }: SceneScreen,
  { side, end }: EclipseStory,
  seconds: number,
): Point {
  const size = findDrawingSize({ button, width, height: width })
  const floated = readTrack(
    [
      [0.04, 0],
      [0.42, 1],
      [end - 0.42, 1],
      [end - 0.04, 0],
    ],
    seconds,
  )
  let farthestRight = button.x

  if (side == -1) {
    farthestRight = Math.min(button.x, width - ROOM_FOR_KID * size)
  }

  return mixPoints(
    button,
    { x: farthestRight, y: Math.max(button.y, ROOM_ABOVE_SUN * size) },
    floated,
  )
}

const ROOM_FOR_KID = 112
const ROOM_ABOVE_SUN = 54

function placeMoon({
  screen,
  story,
  sun,
  seconds,
}: {
  screen: SceneScreen
  story: EclipseStory
  sun: Point
  seconds: number
}): Point {
  const direction = findPushDirection(story)
  const away = readTrack(story.moonAway, seconds)
  let distance = -away * findStartDistance(screen, sun)

  if (story.side == -1) {
    distance = away * FLIES_AWAY * findDrawingSize(screen)
  }

  return {
    x: sun.x + direction.x * distance,
    y: sun.y + direction.y * distance,
  }
}

const FLIES_AWAY = 420

// The kid needs a place to the left of the moon.
function findStartDistance(screen: SceneScreen, sun: Point): number {
  const size = findDrawingSize(screen)

  return clamp(sun.x - 96 * size, 56 * size, 128 * size)
}

function readOut(
  { seconds, lookingOut }: EclipseMoment,
  { end }: EclipseStory,
): number {
  const out = readTrack(
    [
      [0.02, 0],
      [0.34, 1, 'slow-down'],
      [end - 0.3, 1],
      [end - 0.06, 0],
    ],
    seconds,
  )

  return Math.max(out, lookingOut)
}

// First it flies to the moon, then it stays at the moon with both hands. After the
// push it drifts away from it, until its line pulls it home.
function placeKid(
  moment: EclipseMoment,
  story: EclipseStory,
  sun: Point,
): Point {
  const { screen, seconds } = moment
  const { touchesAt, letsGoAt, lineIsTightAt, end } = story
  const size = findDrawingSize(screen)
  const inside = addPoints(sun, { x: 0, y: 7 })

  if (seconds < touchesAt) {
    const flown = readTrack(
      [
        [0.02, 0],
        [touchesAt, 1],
      ],
      seconds,
    )

    return followCurve(
      {
        from: inside,
        bend: addPoints(sun, {
          x: story.flightBend.x * size,
          y: story.flightBend.y * size,
        }),
        to: placeAtMoon(moment, story, touchesAt),
      },
      Math.max(flown, moment.lookingOut * PEEKS_ALONG),
    )
  }

  if (seconds < letsGoAt) {
    return placeAtMoon(moment, story, seconds)
  }

  const letGoPlace = placeAtMoon(moment, story, letsGoAt)
  const farthest = findFarthestPlace(moment, story)

  if (seconds < lineIsTightAt) {
    const drifted = readShare(seconds, letsGoAt, lineIsTightAt)

    return mixPoints(letGoPlace, farthest, drifted * (2 - drifted))
  }

  const pulled = readShare(seconds, lineIsTightAt, end - 0.06)

  return mixPoints(farthest, inside, smoothen(pulled ** 1.3))
}

const PEEKS_ALONG = 0.3

function findFarthestPlace(moment: EclipseMoment, story: EclipseStory): Point {
  const size = findDrawingSize(moment.screen)
  const letGoPlace = placeAtMoon(moment, story, story.letsGoAt)

  return {
    x: letGoPlace.x + story.recoil.x * size,
    y: letGoPlace.y + story.recoil.y * size,
  }
}

function placeAtMoon(
  { screen }: EclipseMoment,
  story: EclipseStory,
  seconds: number,
): Point {
  const size = findDrawingSize(screen)
  const sun = placeSun(screen, story, seconds)
  const moon = placeMoon({ screen, story, sun, seconds })
  const fromKid = turnAround(
    {
      x: MOON_IN_HANDS.x * story.side * KID_SCALE * size,
      y: MOON_IN_HANDS.y * KID_SCALE * size,
    },
    story.pushTurn,
  )

  return { x: moon.x - fromKid.x, y: moon.y - fromKid.y }
}

// During the push the button winds up the line. What is left is just as long as
// the way to the place where it stops the kid.
function readLineLength(
  moment: EclipseMoment,
  story: EclipseStory,
  sun: Point,
): number {
  const { touchesAt, letsGoAt, lineIsTightAt } = story
  const farAway = placeAtMoon(moment, story, touchesAt)
  const longLine = Math.hypot(farAway.x - sun.x, farAway.y - sun.y) * 1.2

  const stoppedMoment = { ...moment, seconds: lineIsTightAt }
  const size = findDrawingSize(moment.screen)
  const stoppedKid = poseKid(stoppedMoment, story, KID_SCALE * size)
  const stoppedBackpack = placeOnScreen(
    {
      place: findFarthestPlace(moment, story),
      turn: readTrack(story.turn, lineIsTightAt),
      side: story.side,
    },
    findBackpack(stoppedKid),
  )
  const shortLine = Math.hypot(
    stoppedBackpack.x - sun.x,
    stoppedBackpack.y - sun.y,
  )

  const woundUp = readTrack(
    [
      [touchesAt, 0],
      [letsGoAt, 1],
      [lineIsTightAt, 1],
    ],
    moment.seconds,
  )

  return mix(Math.max(longLine, shortLine), shortLine, woundUp)
}

// The line is short, so it tugs at the kid when it gets tight.
function readTug(
  { lineIsTightAt, side }: EclipseStory,
  seconds: number,
): number {
  const tug = shake({
    secondsSince: seconds - lineIsTightAt,
    calming: 9,
    swingsPerSecond: 3,
  })

  return tug * 14 * side
}

function poseKid(
  { seconds, clockSeconds }: EclipseMoment,
  story: EclipseStory,
  scale: number,
): KidPose {
  const pose = readPose(story.poses, seconds)
  const pelvis = { x: 0, y: 0 }
  const body = { lean: pose.lean, scale, torsoShare: 1 }
  const neck = findNeck(pelvis, body)
  const paddle = Math.sin((seconds + clockSeconds) * 5) * 1.2

  function enlarge({ x, y }: Point): Point {
    return { x: x * scale, y: y * scale }
  }

  const leftFoot = enlarge({ x: pose.leftFoot.x + paddle, y: pose.leftFoot.y })
  const rightFoot = enlarge({
    x: pose.rightFoot.x - paddle,
    y: pose.rightFoot.y,
  })

  return {
    ...body,
    pelvis,
    neck,
    headTilt: pose.headTilt,
    leftShoulder: findShoulder(neck, body, -1),
    rightShoulder: findShoulder(neck, body, 1),
    leftHand: enlarge(pose.leftHand),
    rightHand: enlarge(pose.rightHand),
    leftFoot: { ...leftFoot, toeAngle: pose.lean - 0.5 },
    rightFoot: { ...rightFoot, toeAngle: pose.lean + 0.6 },
    lowestY: Number.MAX_SAFE_INTEGER,
    clipHalfWidth: Number.MAX_SAFE_INTEGER,
    isInTheAir: true,
    look: { x: 0.8, y: -0.2 },
    eyesOpen: readTrack(story.eyesOpen, seconds),
    mouthOpen: readTrack(story.mouthOpen, seconds),
    hairLift: 0.6,
    isHandOpen: false,
    handSize: 1,
  }
}

function readPose(poses: PoseMoment[], seconds: number): FloatingPose {
  let previousSecond = 0
  let previousPose = FLOATING

  for (const [second, pose] of poses) {
    if (seconds < second) {
      const share = smoothen(readShare(seconds, previousSecond, second))

      return mixPoses(previousPose, pose, share)
    }

    previousSecond = second
    previousPose = pose
  }

  return previousPose
}

function mixPoses(
  before: FloatingPose,
  after: FloatingPose,
  share: number,
): FloatingPose {
  const leftHand = mixPoints(before.leftHand, after.leftHand, share)
  const wayAcross = Math.abs(after.leftHand.x - before.leftHand.x)
  // The hand goes below the chin, never across the face.
  const dip = Math.sin(share * Math.PI) * wayAcross * 0.4

  return {
    lean: mix(before.lean, after.lean, share),
    headTilt: mix(before.headTilt, after.headTilt, share),
    leftHand: { x: leftHand.x, y: leftHand.y + dip },
    rightHand: mixPoints(before.rightHand, after.rightHand, share),
    leftFoot: mixPoints(before.leftFoot, after.leftFoot, share),
    rightFoot: mixPoints(before.rightFoot, after.rightFoot, share),
  }
}

function addPoints(first: Point, second: Point): Point {
  return { x: first.x + second.x, y: first.y + second.y }
}

function turnAround({ x, y }: Point, degrees: number): Point {
  const angle = degrees * TO_RADIANS

  return {
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  }
}
