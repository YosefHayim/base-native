import { findDrawingSize } from './figure-parts'
import {
  type FishingRod,
  findBackGrip,
  findRodTip,
  type Line,
} from './fishing-rod'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import { clamp, mix, mixPoints, readTrack, type Track } from './scene-motion'
import { findNeck, findShoulder, type KidPose } from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene'

interface FishingStory {
  bite: number
  end: number
  // 0 waits behind the button, 1 sits on it.
  out: Track
  // From a rod that is pushed together to a long one.
  rodLength: Track
  // 0 hangs at the tip, 1 is below the screen.
  lineOut: Track
  // 0 leans to the water, 1 leans back with all its weight.
  heave: Track
  // How much hangs on the hook, from 0 to 1.
  weight: Track
  // Where the new page is, far away from the hook. 1 is the bottom, 0 the top.
  farEdge: Track
  // From here the page is free and shoots up. Until then the hook carries it.
  tornFreeAt: number
  eyesOpen: Track
  mouthOpen: Track
  headTilt: Track
}

export interface FishingMoment {
  screen: SceneScreen
  isGettingDark: boolean
  seconds: number
  lookingOut: number
  clockSeconds: number
}

export interface FishingPose {
  kid: KidPose
  rod: FishingRod
  line: Line
  // The button is the stool, and gives way under the weight.
  stool: Point
  out: number
  // How much the kid presses on the button, from 0 to 1.
  sat: number
  // The kid passes behind the button on its way out and home.
  isBehindButton: boolean
  size: number
}

const SITS_AT = 0.32
const FISHER_SCALE = 1.9
const ROD_LENGTH = 64
const LINE_AT_TIP = 12
const BELOW_SCREEN = 18

// How high a sitting kid is above the middle of its stool, on a phone.
const ROOM_ABOVE_STOOL = 106
const ROOM_BESIDE_STOOL = 62

// Three heaves, and every time the night slips back a little.
export const FISHING_THE_NIGHT: FishingStory = {
  bite: 0.8,
  end: 2.4,
  out: [
    [0.02, 0],
    [0.3, 1, 'overshoot'],
    [2.14, 1],
    [2.36, 0, 'speed-up'],
  ],
  rodLength: [
    [0.14, 0],
    [0.36, 1, 'overshoot'],
    [2.02, 1],
    [2.16, 0],
  ],
  lineOut: [
    [0.4, 0],
    [0.62, 1, 'speed-up'],
    [0.86, 1],
    [1.08, 0.68, 'slow-down'],
    [1.17, 0.76],
    [1.4, 0.36, 'slow-down'],
    [1.49, 0.46],
    [1.72, 0.1, 'slow-down'],
    [1.8, 0.16],
    [1.96, 0],
  ],
  heave: [
    [0.3, 0.5],
    [0.44, 0.9],
    [0.54, 0, 'speed-up'],
    [0.7, 0.3],
    [0.8, 0.3],
    [0.87, -0.3, 'slow-down'],
    [1.08, 0.95, 'slow-down'],
    [1.17, 0.3],
    [1.4, 1.05, 'slow-down'],
    [1.49, 0.3],
    [1.72, 1.1, 'slow-down'],
    [1.8, 0.7],
    [1.92, 1.7, 'speed-up'],
    [2.1, 0.5],
  ],
  weight: [
    [0.78, 0],
    [0.86, 1, 'slow-down'],
    [1.08, 0.72],
    [1.17, 0.95],
    [1.4, 0.74],
    [1.49, 1],
    [1.72, 0.8],
    [1.82, 1],
    [1.9, 0, 'speed-up'],
  ],
  farEdge: [
    [0.86, 1.02],
    [1.08, 0.97],
    [1.17, 0.98],
    [1.4, 0.84],
    [1.49, 0.87],
    [1.72, 0.58],
    [1.8, 0.62],
    [2, -0.08, 'speed-up'],
  ],
  tornFreeAt: 1.8,
  eyesOpen: [
    [0.58, 1],
    [0.74, 0.7],
    [0.79, 0.7],
    [0.83, 1.3, 'even'],
    [0.96, 1.2],
    [1, 0.1, 'even'],
    [1.1, 0.1],
    [1.14, 1.1, 'even'],
    [1.24, 1],
    [1.28, 0.1, 'even'],
    [1.42, 0.1],
    [1.46, 1.1, 'even'],
    [1.55, 1],
    [1.59, 0.1, 'even'],
    [1.74, 0.1],
    [1.78, 1.2, 'even'],
    [2, 1.25],
    [2.08, 0.1, 'even'],
  ],
  mouthOpen: [
    [0.78, 0],
    [0.84, 0.9],
    [1, 0.1],
    [1.12, 0.6],
    [1.28, 0.1],
    [1.44, 0.7],
    [1.6, 0.1],
    [1.82, 1.1],
    [2.04, 0.3],
  ],
  headTilt: [
    [0.6, -0.08],
    [0.78, -0.14],
    [0.86, 0.2],
    [1.06, -0.26],
    [1.17, 0.1],
    [1.38, -0.28],
    [1.49, 0.12],
    [1.7, -0.3],
    [1.92, 0.3],
    [2.1, 0],
  ],
}

// It nods off while it waits. Then the sun bites, jumps about and flies home.
export const FISHING_THE_SUN: FishingStory = {
  bite: 0.98,
  end: 2.4,
  out: FISHING_THE_NIGHT.out,
  rodLength: FISHING_THE_NIGHT.rodLength,
  lineOut: [
    [0.38, 0],
    [0.58, 1, 'speed-up'],
    [1.03, 1],
    [1.22, 0.56, 'slow-down'],
    [1.34, 0.7],
    [1.56, 0.2, 'slow-down'],
    [1.64, 0.28],
    [1.76, 0.12, 'slow-down'],
    [1.9, 0],
  ],
  heave: [
    [0.28, 0.5],
    [0.42, 0.9],
    [0.52, 0, 'speed-up'],
    [0.66, 0.4],
    [0.96, 0.1],
    [1.03, -0.45, 'slow-down'],
    [1.22, 1, 'slow-down'],
    [1.34, 0.2],
    [1.56, 1.1, 'slow-down'],
    [1.64, 0.5],
    [1.78, 1.5, 'speed-up'],
    [2, 0.4],
  ],
  weight: [
    [0.96, 0],
    [1.03, 1, 'slow-down'],
    [1.22, 0.6],
    [1.34, 0.9],
    [1.56, 0.55],
    [1.64, 0.8],
    [1.78, 0, 'speed-up'],
  ],
  farEdge: [
    [1.03, 1.02],
    [1.22, 0.9],
    [1.34, 0.92],
    [1.56, 0.62],
    [1.68, 0.58],
    [2, -0.08, 'speed-up'],
  ],
  tornFreeAt: 1.7,
  eyesOpen: [
    [0.56, 0.8],
    [0.68, 0.5],
    [0.74, 0.1],
    [0.98, 0.1],
    [1.02, 1.3, 'even'],
    [1.2, 1.2],
    [1.26, 0.6],
    [1.6, 0.5],
    [1.7, 0.1, 'even'],
    [1.92, 0.1],
    [2, 0.8, 'even'],
  ],
  mouthOpen: [
    [0.5, 0],
    [0.64, 0.8],
    [0.76, 0],
    [0.98, 0],
    [1.03, 1],
    [1.24, 0.2],
    [1.38, 0.6],
    [1.7, 0.5],
    [2, 0.4],
  ],
  headTilt: [
    [0.56, -0.06],
    [0.72, -0.3],
    [0.82, -0.2],
    [0.96, -0.42],
    [1.04, 0.22],
    [1.22, -0.24],
    [1.36, 0.1],
    [1.56, -0.26],
    [1.78, 0.22],
    [2, 0],
  ],
}

export function pickFishingStory(isGettingDark: boolean): FishingStory {
  if (isGettingDark) {
    return FISHING_THE_NIGHT
  }

  return FISHING_THE_SUN
}

export function poseFisher(moment: FishingMoment): FishingPose {
  const { screen, seconds, isGettingDark, lookingOut } = moment
  const story = pickFishingStory(isGettingDark)
  const size = findDrawingSize(screen)
  const out = Math.max(readTrack(story.out, seconds), lookingOut)
  const stool = placeStool(moment, story, size)
  // At first it's so small that the button hides it.
  const scale = mix(0.72, FISHER_SCALE * size, out)

  const pelvis = {
    x: stool.x,
    y: stool.y - SCENE_BUTTON_RADIUS - 1.5 * scale + (1 - out) * 32,
  }

  const heave = readTrack(story.heave, seconds)
  const weight = readTrack(story.weight, seconds)
  const rod = holdRod({ moment, story, pelvis, scale })
  const tip = findRodTip(rod)
  const line = hangLine({ moment, story, tip, weight })

  const leanBack = mix(0.22, -0.42, Math.min(heave, 1.25))
  const body = { lean: leanBack, scale, torsoShare: 1 }
  const neck = findNeck(pelvis, body)

  return {
    rod,
    line,
    stool,
    out,
    sat: readTrack(
      [
        [0.22, 0],
        [SITS_AT, 1],
        [story.end - 0.3, 1],
        [story.end - 0.2, 0],
      ],
      seconds,
    ),
    size,
    isBehindButton: seconds < SITS_AT || seconds > story.end - 0.27,
    kid: {
      ...body,
      pelvis,
      neck,
      headTilt: readTrack(story.headTilt, seconds) + heave * 0.1,
      leftShoulder: findShoulder(neck, body, -1),
      rightShoulder: findShoulder(neck, body, 1),
      leftHand: rod.grip,
      rightHand: findBackGrip(rod),
      ...dangleFeet(moment, { pelvis, scale, out }),
      lowestY: Number.MAX_SAFE_INTEGER,
      clipHalfWidth: Number.MAX_SAFE_INTEGER,
      isInTheAir: false,
      look: { x: -0.8, y: lookAtHook(line, screen) },
      eyesOpen: readTrack(story.eyesOpen, seconds),
      mouthOpen: readTrack(story.mouthOpen, seconds),
      hairLift: clamp(heave - 0.4, -1, 1) * weight,
      isHandOpen: false,
      handSize: 1,
    },
  }
}

// A button far up comes down a little, so the kid on it has room.
function placeStool(
  { screen, seconds }: FishingMoment,
  story: FishingStory,
  size: number,
): Point {
  const { button, height } = screen
  const lowered = Math.max(button.y, ROOM_ABOVE_STOOL * size)
  const lowest = Math.max(button.y, height - SCENE_BUTTON_RADIUS * 2)

  const sinking = readTrack(
    [
      [0.02, 0],
      [0.2, 1.05],
      [0.34, 1],
      [story.end - 0.2, 1],
      [story.end - 0.04, 0],
    ],
    seconds,
  )
  // At the right edge there is no room to lean back.
  const middle = Math.min(button.x, screen.width - ROOM_BESIDE_STOOL * size)

  // Every heave presses it down.
  const weight = readTrack(story.weight, seconds)
  const heave = Math.max(readTrack(story.heave, seconds), 0)

  return {
    x: mix(button.x, middle, sinking),
    y: mix(button.y, Math.min(lowered, lowest), sinking) + weight * heave * 5,
  }
}

function holdRod({
  moment,
  story,
  pelvis,
  scale,
}: {
  moment: FishingMoment
  story: FishingStory
  pelvis: Point
  scale: number
}): FishingRod {
  const { seconds, screen, isGettingDark } = moment
  const heave = readTrack(story.heave, seconds)
  const weight = readTrack(story.weight, seconds)
  const trembling = Math.sin(seconds * 58) * 2.2 * weight
  let bend = 78 * weight

  // The sun is lighter than a whole night.
  if (isGettingDark == false) {
    bend = 62 * weight
  }

  const grip = mixPoints({ x: -19, y: -4.5 }, { x: -15.5, y: -9.5 }, heave)
  const lineOut = readTrack(story.lineOut, seconds)

  return {
    grip: { x: pelvis.x + grip.x * scale, y: pelvis.y + grip.y * scale },
    angle: mix(66, 36, Math.min(heave, 1.2)) + trembling,
    bend: bend + 10,
    length:
      ROD_LENGTH *
      findDrawingSize(screen) *
      readTrack(story.rodLength, seconds),
    reeled: (1 - lineOut) * 3 + 0.4,
    size: findDrawingSize(screen),
  }
}

function hangLine({
  moment,
  story,
  tip,
  weight,
}: {
  moment: FishingMoment
  story: FishingStory
  tip: Point
  weight: number
}): Line {
  const { screen, seconds } = moment
  const size = findDrawingSize(screen)
  const lineOut = readTrack(story.lineOut, seconds)
  const highest = tip.y + LINE_AT_TIP * size
  const lowest = Math.max(screen.height + BELOW_SCREEN * size, highest)
  // What bites swims from side to side.
  const swimming = Math.sin((seconds - story.bite) * 15) * 13 * size * weight
  const isWaiting = weight == 0 && lineOut > 0.02
  const slack = Math.sin(seconds * 7) * 9 * size * Number(isWaiting) * lineOut

  return {
    tip,
    hook: { x: tip.x + swimming * lineOut, y: mix(highest, lowest, lineOut) },
    slack,
  }
}

function lookAtHook({ hook }: Line, { height }: SceneScreen): number {
  return clamp(hook.y / height, 0, 1)
}

// Behind the button the feet are spread, so no leg runs through it.
function dangleFeet(
  { seconds, isGettingDark, clockSeconds }: FishingMoment,
  { pelvis, scale, out }: { pelvis: Point; scale: number; out: number },
) {
  const { end } = pickFishingStory(isGettingDark)
  const dangling = readTrack(
    [
      [SITS_AT, 0],
      [SITS_AT + 0.14, 1],
      [end - 0.42, 1],
      [end - 0.28, 0],
    ],
    seconds,
  )
  const swing = Math.sin((seconds + clockSeconds) * 9)
  const spread = 13 * clamp(out * 2 - 1, 0, 1)
  const tucked = mix(-8, 5, clamp(out * 2 - 1, 0, 1))

  return {
    leftFoot: {
      x: pelvis.x + mix(-spread, -9.5 + swing, dangling) * scale,
      y: pelvis.y + mix(tucked, 12, dangling) * scale,
      toeAngle: -1.2,
    },
    rightFoot: {
      x: pelvis.x + mix(spread, 9 + swing, dangling) * scale,
      y: pelvis.y + mix(tucked, 12.4, dangling) * scale,
      toeAngle: 1.1,
    },
  }
}
