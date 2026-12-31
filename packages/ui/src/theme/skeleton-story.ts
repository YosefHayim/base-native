import { keepBetween } from '../device/keep-between'
import { findDrawingSize } from './figure-parts'
import {
  mix,
  mixPoints,
  moveAlongAngle,
  readShare,
  readSpeed,
  readTrack,
  smoothen,
  softMin,
  type Track,
} from './scene-motion'
import {
  BONES,
  findHip,
  findNeck,
  findShoulder,
  KID_OUTSIDE_SCALE,
  type KidBody,
  type KidPose,
  placeOnHead,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

// The moments of the story, in seconds.
interface Story {
  grab: number
  floor: number
  lift: number
  release: number
  home: number
  duck: number
  end: number
}

interface ScenePlaces extends SceneScreen {
  // How large everything is drawn.
  size: number
  ropeX: number
  grabY: number
  releaseY: number
  floorY: number
  lowestHandY: number
}

export interface SkeletonPress extends SceneScreen {
  seconds: number
  isGettingDark: boolean
  // How far the kid and the rope were out when the button was pressed.
  startPeek: number
  startRopeOut: number
}

// What the button and the rope look like, with or without a press.
export interface SkeletonPose {
  edge: number
  sag: number
  ropeEnd: Point
  ropeBow: number
  tailAngle: number
  kid: KidPose | null
  open: number
  drop: number
  turned: number
}

interface KidMoment {
  seconds: number
  story: Story
  places: ScenePlaces
  isGettingDark: boolean
  startPeek: number
  rope: Point
  readHandY: (seconds: number) => number
  swing: number
}

interface FootMoment {
  side: number
  pelvis: Point
  body: KidBody
  tucked: number
  kneesUp: number
  floorY: number
  speed: number
  kick: number
}

const ROPE_LEFT_OF_BUTTON = 70
export const ROPE_HIDDEN_Y = -40

export const NIGHT_STORY: Story = {
  grab: 0.34,
  floor: 1,
  lift: 1.32,
  release: 1.66,
  home: 1.86,
  duck: 2.24,
  end: 2.42,
}

// The day jams once on its way down, so the kid needs a second heave.
export const DAY_STORY: Story = {
  grab: 0.34,
  floor: 1,
  lift: 1.36,
  release: 1.7,
  home: 1.9,
  duck: 2.28,
  end: 2.46,
}

const LEAP_START = 0.11
const HANGS_STRAIGHT = -0.2
const SECOND_HAND_LOWER = 4.4

export function pickStory(isGettingDark: boolean): Story {
  if (isGettingDark) {
    return NIGHT_STORY
  }

  return DAY_STORY
}

export function findPlaces(screen: SceneScreen): ScenePlaces {
  const { button, height } = screen
  const size = findDrawingSize(screen)

  return {
    ...screen,
    size,
    ropeX: button.x - ROPE_LEFT_OF_BUTTON * mix(1, size, 0.6),
    // A button far down needs a rope that is caught further up.
    grabY: Math.min(button.y + 34 * size, height * 0.55),
    releaseY: button.y - 12,
    floorY: height - 5,
    lowestHandY: height - 24 * size,
  }
}

export function poseSkeleton(press: SkeletonPress): SkeletonPose {
  const { seconds, isGettingDark, startPeek, startRopeOut, height } = press
  const story = pickStory(isGettingDark)
  const places = findPlaces(press)
  const startRopeY = mix(ROPE_HIDDEN_Y, places.grabY, startRopeOut)
  const handHeights = listHandHeights({
    places,
    story,
    isGettingDark,
    startRopeY,
  })

  function readHandY(second: number) {
    return readTrack(handHeights, second)
  }

  function readEdge(second: number) {
    return readEdgeOfNewPage({ second, story, places, readHandY })
  }

  const sinceGrab = Math.max(seconds - story.grab, 0)
  const swing = Math.exp(-3.4 * sinceGrab) * Math.sin(10 * sinceGrab)
  const ropeEnd = {
    x: places.ropeX + readRopeSway(seconds, story) - swing * 13 * places.size,
    y: readHandY(seconds),
  }

  const kid = poseKid({
    seconds,
    story,
    places,
    isGettingDark,
    startPeek,
    rope: ropeEnd,
    readHandY,
    swing,
  })

  const edge = readEdge(seconds)
  const edgeSpeed = readSpeed(readEdge, seconds)
  const deepestSag = Math.min(26, edge, (height - edge) * 0.7)
  const handSpeed = readSpeed(readHandY, seconds)

  return {
    edge,
    sag: keepBetween(edgeSpeed * 0.024, 0, deepestSag),
    ropeEnd,
    ropeBow: readRopeBow(seconds, story),
    tailAngle: keepBetween(-swing * 0.5 + handSpeed * 0.0001, -0.5, 0.5),
    kid,
    open: readButtonOpening(seconds, story, startPeek),
    drop: readButtonDrop(seconds, story),
    turned: turnSign(edge, press),
  }
}

// The sign changes while the edge of the new page goes over the button.
export function turnSign(
  edge: number,
  { button, height, isGettingDark }: SceneScreen & { isGettingDark: boolean },
): number {
  const lastEdge = Math.min(button.y + 50, height)
  const turned = smoothen(readShare(edge, button.y, lastEdge))

  if (isGettingDark) {
    return turned
  }

  return 1 - turned
}

function listHandHeights({
  places,
  story,
  isGettingDark,
  startRopeY,
}: {
  places: ScenePlaces
  story: Story
  isGettingDark: boolean
  startRopeY: number
}): Track {
  const { grabY, lowestHandY, releaseY, size } = places
  const jamY = mix(grabY, lowestHandY, 0.4)

  // The weight of the kid stretches the rope, and it springs back a little.
  let wayDown: Track = [
    [0.43, grabY + 24 * size, 'slow-down'],
    [0.53, grabY + 13 * size, 'smooth'],
  ]

  if (isGettingDark == false) {
    wayDown = [
      [0.41, grabY + 18 * size, 'slow-down'],
      [0.57, jamY, 'smooth'],
      [0.63, jamY - 12 * size, 'slow-down'],
      [0.69, jamY - 4 * size, 'smooth'],
    ]
  }

  return [
    [0, startRopeY],
    [0.04, startRopeY],
    [0.3, grabY, 'overshoot'],
    [story.grab, grabY],
    ...wayDown,
    [story.floor, lowestHandY, 'heavy'],
    [story.floor + 0.07, lowestHandY - 7, 'slow-down'],
    [story.lift, lowestHandY, 'smooth'],
    [story.release, releaseY, 'smooth'],
    [story.release + 0.05, releaseY - 14, 'slow-down'],
    [story.release + 0.24, ROPE_HIDDEN_Y, 'speed-up'],
  ]
}

// The new page first runs down the rope to the fist, and then goes with it.
function readEdgeOfNewPage({
  second,
  story,
  places,
  readHandY,
}: {
  second: number
  story: Story
  places: ScenePlaces
  readHandY: (seconds: number) => number
}): number {
  const { height, lowestHandY } = places

  if (second <= story.grab) {
    return 0
  }

  // The hand springs back at the floor, but the page stays down.
  if (second >= story.floor) {
    return height
  }

  const wayToFist = readTrack(
    [
      [story.grab, 0],
      [story.grab + 0.2, 1],
    ],
    second,
  )
  const belowFist = readTrack(
    [
      [story.floor - 0.12, 0],
      [story.floor, height - lowestHandY],
    ],
    second,
  )

  return Math.min(readHandY(second) * wayToFist + belowFist, height)
}

// The rope swings by itself when it falls, and calms down in the hand.
function readRopeSway(seconds: number, story: Story): number {
  if (seconds < story.grab) {
    return Math.exp(-5 * seconds) * Math.sin(16 * seconds) * 12
  }

  const swayAtGrab = Math.exp(-5 * story.grab) * Math.sin(16 * story.grab) * 12

  return swayAtGrab * Math.exp(-12 * (seconds - story.grab))
}

// A freed rope whips a little on its way up.
function readRopeBow(seconds: number, { grab, release }: Story): number {
  return readTrack(
    [
      [0.04, 0],
      [0.16, 9],
      [0.28, -5],
      [grab, 0],
      [release, 0],
      [release + 0.08, 13],
      [release + 0.18, -9],
      [release + 0.24, 0],
    ],
    seconds,
  )
}

function readButtonOpening(
  seconds: number,
  { release, home, duck, end }: Story,
  startPeek: number,
): number {
  return readTrack(
    [
      [0, keepBetween(startPeek, 0, 1)],
      [0.09, 1, 'slow-down'],
      [0.26, 1],
      [0.44, 0, 'overshoot'],
      [release - 0.04, 0],
      [home - 0.06, 1, 'slow-down'],
      [duck + 0.02, 1],
      [end, 0, 'overshoot'],
    ],
    seconds,
  )
}

function readButtonDrop(seconds: number, { home, duck, end }: Story): number {
  return readTrack(
    [
      [0, 0],
      [0.09, 3.4],
      [0.2, -1.6],
      [0.32, 1],
      [0.44, 0],
      [home - 0.04, 0],
      [home + 0.05, 4],
      [home + 0.16, -1],
      [home + 0.26, 0],
      [duck, 0],
      [end - 0.06, 2.4],
      [end, 0],
    ],
    seconds,
  )
}

// The body on a press

function poseKid(moment: KidMoment): KidPose {
  const { seconds, story, places, isGettingDark, rope, startPeek } = moment
  const sinceGrab = Math.max(seconds - story.grab, 0)
  const isAfterGrab = Number(seconds > story.grab)
  const lateSwing =
    Math.exp(-3.2 * sinceGrab) * Math.sin(10 * sinceGrab - 0.8) * isAfterGrab

  const body = {
    lean: readLean(seconds, story) - lateSwing * 0.42,
    scale: readScale(seconds, story, places.size),
    torsoShare: readTorsoShare(seconds, story),
  }

  const pelvis = placePelvis(moment, body)
  const neck = findNeck(pelvis, body)
  const leftShoulder = findShoulder(neck, body, -1)
  const rightShoulder = findShoulder(neck, body, 1)
  const headTilt = readHeadTilt(seconds, story) - lateSwing * 0.16
  const isHanging = seconds > story.grab && seconds < story.release
  const handSpeed = readSpeed(moment.readHandY, seconds)

  return {
    ...body,
    pelvis,
    neck,
    headTilt,
    leftShoulder,
    rightShoulder,
    leftHand: placeLeftHand({ moment, body, leftShoulder, rope }),
    rightHand: placeRightHand({
      moment,
      body,
      neck,
      headTilt,
      rightShoulder,
      lateSwing,
    }),
    ...placeFeet(moment, body, pelvis),
    lowestY: findLowestY(seconds, story, places),
    clipHalfWidth: findClipHalfWidth(seconds, story, places),
    isInTheAir: isKidInTheAir(seconds, story),
    look: readLook(seconds, story),
    eyesOpen: readEyes(seconds, story, isGettingDark),
    mouthOpen: readMouth(seconds, story, isGettingDark),
    hairLift: keepBetween(handSpeed * 0.0012 * Number(isHanging), -1, 1),
    isHandOpen: isGettingDark && readGreeting(seconds, story) > 0.5,
    handSize: readTrack(
      [
        [0, keepBetween(startPeek * 2, 0, 1)],
        [0.06, 1],
        [story.duck + 0.06, 1],
        [story.duck + 0.12, 0],
      ],
      seconds,
    ),
  }
}

function findLowestY(
  seconds: number,
  { home }: Story,
  { button, height }: ScenePlaces,
): number {
  if (seconds < 0.155 || seconds > home - 0.05) {
    return button.y + 11
  }

  return height
}

// On its way in or out the kid is narrower than the button.
function findClipHalfWidth(
  seconds: number,
  { duck }: Story,
  { width }: ScenePlaces,
): number {
  if (seconds < 0.13 || seconds > duck + 0.07) {
    return 15
  }

  return width
}

// In the air the kid passes behind the button, and its hands do too.
function isKidInTheAir(
  seconds: number,
  { grab, release, home }: Story,
): boolean {
  const isLeaping = seconds > 0.17 && seconds < grab
  const isFallingHome = seconds > release && seconds < home - 0.04

  return isLeaping || isFallingHome
}

function readScale(
  seconds: number,
  { grab, release, home }: Story,
  size: number,
): number {
  const outside = KID_OUTSIDE_SCALE * size

  return readTrack(
    [
      [LEAP_START, 1],
      [grab, outside, 'slow-down'],
      [release, outside],
      [home, 1],
    ],
    seconds,
  )
}

function readTorsoShare(
  seconds: number,
  { grab, floor, lift, release, home }: Story,
): number {
  return readTrack(
    [
      [0, 1],
      [0.09, 0.9],
      [0.2, 1.08],
      [grab, 1],
      [0.45, 1.06],
      [floor - 0.12, 1.06],
      [floor + 0.02, 0.76, 'slow-down'],
      [floor + 0.15, 1.02],
      [lift - 0.04, 0.86],
      [lift + 0.12, 1.1],
      [release, 1],
      [home, 0.94],
      [home + 0.1, 1],
    ],
    seconds,
  )
}

function readLean(
  seconds: number,
  { grab, floor, lift, release, home }: Story,
): number {
  const lean = readTrack(
    [
      [LEAP_START, 0],
      [0.22, 0.3],
      [grab, 0.42],
      [0.6, 0.12],
      [floor, -0.16],
      [lift, -0.2],
      [lift + 0.1, 0.05],
      [release, 0.18],
      [home, 0],
    ],
    seconds,
  )

  if (seconds < release) {
    const sway = readTrack(
      [
        [lift, 0],
        [lift + 0.14, -0.16],
        [release, 0.24],
      ],
      seconds,
    )

    return lean + sway
  }

  const swayLeft = readTrack(
    [
      [release, 0.24],
      [home, 0],
    ],
    seconds,
  )

  return lean + swayLeft
}

function readHeadTilt(
  seconds: number,
  { grab, floor, lift, release, home, duck, end }: Story,
): number {
  return readTrack(
    [
      [0, 0],
      [0.09, -0.06],
      [0.22, -0.2],
      [grab, 0.1],
      [0.5, 0.26],
      [floor - 0.1, 0.2],
      [floor + 0.02, -0.1],
      [floor + 0.16, 0.16],
      [lift, 0.12],
      [lift + 0.14, 0.24],
      [release, 0.1],
      [home, 0],
      [home + 0.16, 0.13],
      [home + 0.28, 0.02],
      [duck, 0.1],
      [end, 0],
    ],
    seconds,
  )
}

// Where the body is

export function findPelvisInButton(button: Point, peek: number): Point {
  return { x: button.x, y: button.y + 36 - 25 * peek }
}

function placePelvis(moment: KidMoment, body: KidBody): Point {
  const { seconds, story, places, startPeek } = moment
  const { home, duck, end } = story

  const peek = readTrack(
    [
      [0, startPeek],
      [0.09, 0.78],
      [0.13, 0.95],
      [home - 0.02, 1],
      [home + 0.05, 0.66, 'slow-down'],
      [home + 0.15, 1.08],
      [home + 0.24, 1],
      [duck, 1.04],
      [end, 0, 'speed-up'],
    ],
    seconds,
  )

  const inButton = findPelvisInButton(places.button, peek)

  if (seconds < LEAP_START || seconds >= home) {
    return inButton
  }

  const hanging = placeHangingPelvis(moment, body)

  if (seconds < story.grab) {
    return leapToTheRope(seconds, story, inButton, hanging)
  }

  if (seconds < story.release) {
    return hanging
  }

  return fallHome(seconds, story, hanging, inButton)
}

function leapToTheRope(
  seconds: number,
  { grab }: Story,
  inButton: Point,
  hanging: Point,
): Point {
  const share = (seconds - LEAP_START) / (grab - LEAP_START)
  const jump = 23 * 4 * share * (1 - share) * (1 - share * 0.5)

  return {
    x: mix(inButton.x, hanging.x, smoothen(share) * 0.4 + share * 0.6),
    y: mix(inButton.y, hanging.y, share ** 2.2) - jump,
  }
}

// The kid keeps its speed for a moment, and then falls into the button.
function fallHome(
  seconds: number,
  { release, home }: Story,
  hanging: Point,
  inButton: Point,
): Point {
  const share = (seconds - release) / (home - release)
  const jump = 13 * 4 * share * (1 - share)

  return {
    x: mix(hanging.x, inButton.x, keepBetween(share * 1.15, 0, 1)),
    y: mix(hanging.y, inButton.y, smoothen(share)) - jump,
  }
}

// With both hands on the rope the body hangs straight below it. On the floor and
// for the jump home the left hand holds on alone.
function placeHangingPelvis(moment: KidMoment, body: KidBody): Point {
  const { seconds, story, places, isGettingDark, rope, swing } = moment
  const { grab, floor, lift, release } = story

  const armAngle =
    readTrack(
      [
        [grab, 0.5],
        [grab + 0.16, HANGS_STRAIGHT],
        [floor - 0.16, HANGS_STRAIGHT],
        [floor, 0.95],
        [lift, 0.95],
        [lift + 0.14, HANGS_STRAIGHT],
        [release - 0.08, HANGS_STRAIGHT],
        [release, 0.3],
      ],
      seconds,
    ) -
    swing * 0.55

  const armLength =
    BONES.arm * 2 * body.scale * readArmShare(seconds, story, isGettingDark)
  const shoulder = moveAlongAngle(rope, armAngle, armLength)
  const shoulderFromNeck = findShoulder({ x: 0, y: 0 }, body, -1)

  const neck = {
    x: shoulder.x - shoulderFromNeck.x,
    y: shoulder.y - shoulderFromNeck.y,
  }

  const torsoLength = BONES.torso * body.scale * body.torsoShare
  const pelvis = moveAlongAngle(neck, body.lean, torsoLength)

  const crouch = readTrack(
    [
      [floor - 0.06, 15],
      [floor + 0.03, 6, 'slow-down'],
      [floor + 0.16, 13],
      [lift - 0.05, 8],
      [lift + 0.04, 13],
    ],
    seconds,
  )

  const lowestPelvisY = places.floorY - crouch * body.scale

  return { x: pelvis.x, y: softMin(pelvis.y, lowestPelvisY, 10) }
}

function readArmShare(
  seconds: number,
  { grab, release }: Story,
  isGettingDark: boolean,
): number {
  if (isGettingDark) {
    return readTrack(
      [
        [grab, 0.97],
        [0.42, 0.98],
        [release - 0.1, 0.98],
        [release, 0.86],
      ],
      seconds,
    )
  }

  // The heave at the jam pulls the arm in.
  return readTrack(
    [
      [0.58, 0.98],
      [0.69, 0.58, 'slow-down'],
      [0.77, 0.98, 'speed-up'],
      [release - 0.1, 0.98],
      [release, 0.86],
    ],
    seconds,
  )
}

// Hands

// The left hand holds the rim, then the rope, then the rim again.
function placeLeftHand({
  moment,
  body,
  leftShoulder,
  rope,
}: {
  moment: KidMoment
  body: KidBody
  leftShoulder: Point
  rope: Point
}): Point {
  const { seconds, story, places } = moment
  const { grab, release, home } = story
  const rim = findRims(places.button).left

  if (seconds <= release) {
    const reaching = readTrack(
      [
        [LEAP_START, 0],
        [grab - 0.03, 1],
      ],
      seconds,
    )

    return mixPoints(rim, rope, reaching)
  }

  const comingHome = readTrack(
    [
      [release, 0],
      [home - 0.02, 1],
    ],
    seconds,
  )
  const lettingGo = readTrack(
    [
      [release, 0],
      [release + 0.09, 1],
    ],
    seconds,
  )
  const reachingRim = readTrack(
    [
      [release + 0.08, 0],
      [home, 1],
    ],
    seconds,
  )

  const armBehind = moveAlongAngle(
    leftShoulder,
    mix(-2.7, -2, comingHome),
    BONES.arm * 1.8 * body.scale,
  )
  const freeHand = mixPoints(rope, armBehind, lettingGo)

  return mixPoints(freeHand, rim, reachingRim)
}

export function findRims(button: Point): { left: Point; right: Point } {
  return {
    left: { x: button.x - 11.5, y: button.y - 9 },
    right: { x: button.x + 11.5, y: button.y - 9 },
  }
}

function placeRightHand({
  moment,
  body,
  neck,
  headTilt,
  rightShoulder,
  lateSwing,
}: {
  moment: KidMoment
  body: KidBody
  neck: Point
  headTilt: number
  rightShoulder: Point
  lateSwing: number
}): Point {
  const { seconds, story, places, isGettingDark, rope } = moment
  const rim = findRims(places.button).right
  const holding = readSecondGrip(seconds, story)
  const belowOtherHand = {
    x: rope.x,
    y: rope.y + SECOND_HAND_LOWER * body.scale,
  }
  const freeHand = moveAlongAngle(
    rightShoulder,
    readRightArmAngle(seconds, story) + lateSwing * 0.3,
    BONES.arm * 2 * body.scale * readRightArmShare(seconds, story),
  )

  const leavingRim = readTrack(
    [
      [LEAP_START - 0.02, 0],
      [0.2, 1],
    ],
    seconds,
  )

  if (isGettingDark == false) {
    // By day the free hand keeps the sun out of the eyes.
    const brow = placeOnHead(
      neck,
      { headTilt, scale: body.scale },
      { x: 8.6, y: -17.6 },
    )
    const hand = mixPoints(rim, freeHand, leavingRim)
    const shadingHand = mixPoints(hand, brow, readShading(seconds, story))

    return mixPoints(shadingHand, belowOtherHand, holding)
  }

  if (seconds <= story.home - 0.02) {
    const hand = mixPoints(rim, freeHand, leavingRim)

    return mixPoints(hand, belowOtherHand, holding)
  }

  const duckingAway = readTrack(
    [
      [story.duck, 0],
      [story.duck + 0.08, 1],
    ],
    seconds,
  )
  const wavingHand = wave(places.button, seconds - story.home)
  const hand = mixPoints(freeHand, rim, duckingAway)

  return mixPoints(hand, wavingHand, readGreeting(seconds, story))
}

export function wave(button: Point, seconds: number): Point {
  const turn = Math.sin(seconds * 23)

  return {
    x: button.x + 21 + turn * 4.2,
    y: button.y - 23 - Math.abs(turn) * 0.8,
  }
}

// The right hand catches the rope a moment after the left one.
export function readSecondGrip(
  seconds: number,
  { grab, floor, lift, release }: Story,
): number {
  return readTrack(
    [
      [grab + 0.02, 0],
      [grab + 0.14, 1],
      [floor - 0.12, 1],
      [floor + 0.02, 0],
      [lift, 0],
      [lift + 0.12, 1],
      [release - 0.08, 1],
      [release + 0.02, 0],
    ],
    seconds,
  )
}

function readGreeting(seconds: number, { home, duck }: Story): number {
  return readTrack(
    [
      [home - 0.02, 0],
      [home + 0.12, 1],
      [duck - 0.02, 1],
      [duck + 0.08, 0],
    ],
    seconds,
  )
}

function readShading(
  seconds: number,
  { floor, lift, home, duck }: Story,
): number {
  return readTrack(
    [
      [floor - 0.06, 0],
      [floor + 0.06, 1],
      [lift, 1],
      [lift + 0.1, 0],
      [home, 0],
      [home + 0.12, 1],
      [duck - 0.02, 1],
      [duck + 0.08, 0],
    ],
    seconds,
  )
}

function readRightArmAngle(
  seconds: number,
  { grab, floor, lift, release, home }: Story,
): number {
  return readTrack(
    [
      [LEAP_START, 1.6],
      [0.2, 2.5],
      [grab, 1.5],
      [0.46, 0.7],
      [0.62, 1.7],
      [floor - 0.12, 2.35],
      [floor + 0.02, 1.15],
      [lift, 1.35],
      [lift + 0.14, 0.42],
      [release - 0.06, 0.3],
      [release + 0.1, 1.9],
      [home, 2.2],
    ],
    seconds,
  )
}

function readRightArmShare(
  seconds: number,
  { floor, lift, home }: Story,
): number {
  return readTrack(
    [
      [LEAP_START, 0.7],
      [0.24, 0.94],
      [floor - 0.1, 0.92],
      [floor + 0.02, 0.8],
      [lift + 0.1, 0.95],
      [home, 0.8],
    ],
    seconds,
  )
}

// Feet

// They follow after the body: up on the way down, and behind on the way up.
function placeFeet(moment: KidMoment, body: KidBody, pelvis: Point) {
  const { seconds, story, places, isGettingDark, readHandY } = moment
  const { grab, release } = story
  const isHanging = Number(seconds > grab && seconds < release)
  const sinceGrab = Math.max(seconds - grab, 0)

  const tucked = readTrack(
    [
      [LEAP_START, 1],
      [0.24, 0.9],
      [grab + 0.02, 0.05],
      [release - 0.04, 0],
      [release + 0.08, 1],
    ],
    seconds,
  )

  const shared = {
    pelvis,
    body,
    tucked,
    floorY: places.floorY,
    kneesUp: readKneesUp(seconds, isGettingDark),
  }

  return {
    leftFoot: placeFoot({
      ...shared,
      side: -1,
      speed: readSpeed(readHandY, seconds - 0.035) * isHanging,
      kick: kickLeg(sinceGrab, 1.5),
    }),
    rightFoot: placeFoot({
      ...shared,
      side: 1,
      speed: readSpeed(readHandY, seconds - 0.06) * isHanging,
      kick: kickLeg(sinceGrab, 2.1),
    }),
  }
}

function readKneesUp(seconds: number, isGettingDark: boolean): number {
  if (isGettingDark) {
    return 0
  }

  return readTrack(
    [
      [0.6, 0],
      [0.69, 1],
      [0.77, 0],
    ],
    seconds,
  )
}

function kickLeg(sinceGrab: number, delay: number): number {
  if (sinceGrab == 0) {
    return 0
  }

  return -Math.exp(-3 * sinceGrab) * Math.sin(10 * sinceGrab - delay) * 0.8
}

function placeFoot({
  side,
  pelvis,
  body,
  tucked,
  kneesUp,
  floorY,
  speed,
  kick,
}: FootMoment) {
  const hip = findHip(pelvis, body, side)
  const falling = keepBetween(speed / 1700, 0, 1)
  const rising = keepBetween(-speed / 1700, 0, 1)

  const spread =
    0.13 + falling * 0.62 - rising * 0.06 + tucked * 0.3 + kneesUp * 0.2
  const stretched =
    0.95 - falling * 0.3 + rising * 0.04 - tucked * 0.5 - kneesUp * 0.42

  const foot = moveAlongAngle(
    hip,
    body.lean * 0.7 + kick + side * spread,
    BONES.leg * 2 * body.scale * stretched,
  )
  const standing = keepBetween((foot.y - (floorY - 14)) / 14, 0, 1)

  return {
    x: mix(foot.x, pelvis.x + side * 8.5 * body.scale, standing),
    y: softMin(foot.y, floorY, 3),
    toeAngle: mix(body.lean + side * 0.75, side * 1.5, standing),
  }
}

// Face

function readLook(
  seconds: number,
  { grab, floor, lift, release, home }: Story,
): Point {
  return {
    x: readTrack(
      [
        [0, -0.2],
        [0.09, -1],
        [grab, -0.8],
        [0.5, -0.5],
        [floor, 0],
        [lift, 0],
        [lift + 0.1, -0.5],
        [release, 0.9],
        [home, 0.2],
        [home + 0.1, 0],
      ],
      seconds,
    ),
    y: readTrack(
      [
        [0, 0],
        [0.09, 0.5],
        [grab, -0.9],
        [0.44, -0.8],
        [0.6, 0.9],
        [floor, 0.5],
        // On the floor the kid looks straight at whoever is watching.
        [floor + 0.08, 0],
        [lift - 0.08, 0],
        [lift, -0.6],
        [release - 0.08, -0.9],
        [release + 0.08, 0.7],
        [home + 0.08, 0],
      ],
      seconds,
    ),
  }
}

function readMouth(
  seconds: number,
  { grab, floor, lift, release, home, duck }: Story,
  isGettingDark: boolean,
): number {
  return readTrack(
    [
      [0.1, 0],
      [0.2, 0.7],
      [grab, 0.2],
      [0.55, 0.3],
      [0.72, 1],
      [floor - 0.03, 1],
      [floor + 0.05, 0],
      [floor + 0.16, 0.6],
      [lift - 0.04, 0.5],
      [lift, 0],
      [lift + 0.1, 0.8],
      [release, 0.6],
      [home, 0.1],
      [home + 0.1, 0.5 * Number(isGettingDark)],
      [duck, 0],
    ],
    seconds,
  )
}

function readEyes(
  seconds: number,
  { grab, floor, lift, home, duck }: Story,
  isGettingDark: boolean,
): number {
  if (isGettingDark) {
    return readTrack(
      [
        [0, 1],
        [0.24, 1.15],
        [0.41, 1.15],
        [0.45, 0.1],
        [0.5, 1],
        [0.7, 1.15],
        [floor - 0.03, 1.1],
        [floor + 0.02, 0.1],
        [floor + 0.09, 0.1],
        [floor + 0.14, 1],
        [home, 1],
        [home + 0.05, 0.1],
        [home + 0.11, 1],
        [duck - 0.02, 1],
        [duck + 0.05, 0.1],
      ],
      seconds,
    )
  }

  return readTrack(
    [
      [0, 0.55],
      [0.12, 1],
      [grab, 1],
      [0.6, 0.9],
      [0.68, 0.12],
      [0.76, 0.5],
      [floor - 0.1, 0.4],
      [floor, 0.12],
      [lift - 0.04, 0.32],
      [lift + 0.1, 0.8],
      [home, 0.7],
      [home + 0.06, 0.12],
      [home + 0.14, 0.34],
      [duck - 0.04, 0.5],
      [duck + 0.05, 0.1],
    ],
    seconds,
  )
}
