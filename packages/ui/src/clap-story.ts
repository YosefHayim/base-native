import { findEyes, type KidHand, type LyingKid } from './clapping-kid'
import { findDrawingSize } from './figure-parts'
import { type MoonLook, type MoonPlace, placeOnMoon } from './moon-bed'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import {
  clamp,
  mix,
  mixPoints,
  readTrack,
  shake,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene'

interface ClapStory {
  // The two seconds the hands touch.
  firstClap: number
  secondClap: number
  end: number
  // 0 waits behind the button, 1 is at its place on the page.
  out: Track
  // 0 is a touch, 1 is wide open.
  openHands: Track
  // From clapping to what the hands do afterwards.
  handsAtRest: Track
  headLift: Track
  eyesOpen: Track
  mouthOpen: Track
  moonEyes: Track
  sunny: Track
  rays: Track
}

const HANDS_TOUCH = {
  left: { x: 16.4, y: -14.9, turn: 45 },
  right: { x: 14.8, y: -16.5, turn: 45 },
}

const HANDS_OPEN = {
  left: { x: 21, y: -5, turn: 82 },
  right: { x: 9.5, y: -29, turn: 6 },
}

// One hand on the belly, the other one over the head.
const HANDS_ASLEEP = {
  left: { x: 10.5, y: 1.4, turn: 96 },
  right: { x: -3, y: -25, turn: -74 },
}

// Between the two palms.
const TOUCH = { x: 18, y: -18 }

const FIGURE_SCALE = 2.1
const SMALLEST_SHARE = 0.3

// How much room the moon needs around its middle, with its rays and a raised hand.
const ROOM = { beside: 36, above: 40, below: 36 }

export const FALLING_ASLEEP: ClapStory = {
  firstClap: 0.62,
  secondClap: 1.12,
  end: 2.3,
  out: [
    [0.02, 0],
    [0.4, 1, 'overshoot'],
    [1.9, 1],
    [2.2, 0, 'speed-up'],
  ],
  openHands: [
    [0.2, 0.35],
    [0.48, 1, 'slow-down'],
    [0.53, 1],
    [0.62, 0, 'speed-up'],
    [0.65, 0],
    [0.74, 0.4, 'slow-down'],
    [0.82, 0.36],
    [1, 1.12, 'slow-down'],
    [1.04, 1.12],
    [1.12, 0, 'speed-up'],
    [1.15, 0],
    [1.25, 0.34, 'slow-down'],
  ],
  handsAtRest: [
    [1.26, 0],
    [1.56, 1],
  ],
  headLift: [
    [0.3, 0],
    [0.5, 9],
    [0.63, 14, 'speed-up'],
    [0.84, 7],
    [1.02, 12],
    [1.13, 17, 'speed-up'],
    [1.3, 10],
    [1.62, -5],
  ],
  eyesOpen: [
    [0.56, 1],
    [0.6, 0.1, 'even'],
    [0.7, 0.1],
    [0.74, 1.1, 'even'],
    [1.06, 1.1],
    [1.1, 0.1, 'even'],
    [1.2, 0.1],
    [1.24, 1, 'even'],
    [1.36, 0.8],
    [1.5, 0.1],
  ],
  mouthOpen: [
    [0.54, 0],
    [0.64, 0.6],
    [0.86, 0.2],
    [1.13, 0.8],
    [1.28, 0.1],
    [1.42, 1.1],
    [1.62, 0],
  ],
  moonEyes: [
    [1.2, 1],
    [1.5, 0.3],
  ],
  sunny: [[0, 0]],
  rays: [[0, 0]],
}

export const WAKING_UP: ClapStory = {
  firstClap: 0.74,
  secondClap: 1.24,
  end: 2.4,
  out: [
    [0.02, 0],
    [0.44, 1, 'overshoot'],
    [2, 1],
    [2.3, 0, 'speed-up'],
  ],
  openHands: [
    [0.3, 0.3],
    [0.6, 0.9, 'slow-down'],
    [0.65, 0.9],
    [0.74, 0, 'speed-up'],
    [0.77, 0],
    [0.86, 0.34, 'slow-down'],
    [0.96, 0.3],
    [1.12, 1.1, 'slow-down'],
    [1.16, 1.1],
    [1.24, 0, 'speed-up'],
    [1.27, 0],
    [1.38, 0.8, 'slow-down'],
  ],
  handsAtRest: [
    [1.4, 0],
    [1.54, 1],
    [1.8, 1],
    // One eye looks out between the hands.
    [1.88, 0.84],
    [1.96, 0.84],
    [2.04, 1],
  ],
  headLift: [
    [0.4, -5],
    [0.66, 4],
    [0.8, 9, 'speed-up'],
    [0.96, 3],
    [1.25, 13, 'speed-up'],
    [1.36, 24, 'slow-down'],
    [1.56, 4],
    [1.88, 8],
  ],
  eyesOpen: [
    [0.54, 0.1],
    [0.6, 0.62, 'even'],
    [0.68, 0.62],
    [0.72, 0.1, 'even'],
    [0.84, 0.1],
    [0.94, 0.62, 'even'],
    [1.18, 0.62],
    [1.22, 0.1, 'even'],
    [1.29, 0.1],
    [1.33, 1.25, 'even'],
    [1.46, 1.25],
    [1.52, 0.1, 'even'],
    [1.84, 0.1],
    [1.88, 0.9, 'even'],
    [1.96, 0.9],
    [2, 0.1, 'even'],
  ],
  mouthOpen: [
    [0.44, 0.1],
    [0.58, 0.9],
    [0.74, 0],
    [1.28, 0.1],
    [1.36, 1.2],
    [1.6, 0.8],
    [1.9, 0.2],
  ],
  moonEyes: [
    [0.82, 0],
    [0.9, 0.5],
    [1.08, 0.3],
    [1.3, 0.5],
    [1.4, 1.25, 'overshoot'],
    [1.7, 1],
  ],
  sunny: [
    [1.26, 0],
    [1.46, 1, 'slow-down'],
  ],
  rays: [
    [1.36, 0],
    [1.62, 1, 'overshoot'],
  ],
}

export function pickClapStory(isGettingDark: boolean): ClapStory {
  if (isGettingDark) {
    return FALLING_ASLEEP
  }

  return WAKING_UP
}

// Below the button, or above it when there is no room.
function findPlaceOnPage({ button, width, height }: SceneScreen): MoonPlace {
  const wantedScale = FIGURE_SCALE * findDrawingSize({ button, width, height })
  const scale = Math.min(wantedScale, width / 80, height / 80)
  const besideButton = button.x - 24 * scale
  const belowButton = button.y + SCENE_BUTTON_RADIUS + (ROOM.above - 3) * scale
  const aboveButton = button.y - SCENE_BUTTON_RADIUS - (ROOM.below - 6) * scale
  const hasRoomBelow = belowButton + ROOM.below * scale <= height
  let y = belowButton

  if (hasRoomBelow == false) {
    y = clamp(aboveButton, ROOM.above * scale, height - ROOM.below * scale)
  }

  return {
    middle: {
      x: clamp(besideButton, ROOM.beside * scale, width - ROOM.beside * scale),
      y,
    },
    scale,
    rock: 0,
  }
}

export function placeMoon({
  screen,
  story,
  seconds,
  lookingOut,
}: {
  screen: SceneScreen
  story: ClapStory
  seconds: number
  lookingOut: number
}): MoonPlace & { out: number } {
  const onPage = findPlaceOnPage(screen)
  const out = Math.max(readTrack(story.out, seconds), lookingOut)
  const pushed =
    pushMoon(seconds - story.firstClap) * 0.7 +
    pushMoon(seconds - story.secondClap)
  const floating = Math.sin(seconds * 3.4)

  return {
    middle: {
      x: mix(screen.button.x, onPage.middle.x, out),
      y:
        mix(screen.button.y, onPage.middle.y, out) +
        (floating * 1.2 + pushed * 3.4) * onPage.scale * 0.5,
    },
    scale: onPage.scale * mix(SMALLEST_SHARE, 1, out),
    rock: floating * 1.6 - pushed * 6 + (1 - out) * 14,
    out,
  }
}

// Every clap pushes the moon, and it rocks until it's calm.
function pushMoon(secondsSince: number): number {
  return shake({ secondsSince, calming: 5, swingsPerSecond: 2 })
}

// The sound begins between the hands, where they are at the moment of the touch.
export function findTouch(
  screen: SceneScreen,
  story: ClapStory,
  clapSecond: number,
): Point {
  const moon = placeMoon({ screen, story, seconds: clapSecond, lookingOut: 0 })

  return placeOnMoon(moon, TOUCH)
}

export function poseKid({
  isGettingDark,
  seconds,
  footSwing,
  lookingOut,
}: {
  isGettingDark: boolean
  seconds: number
  footSwing: number
  lookingOut: number
}): LyingKid {
  const story = pickClapStory(isGettingDark)
  const headLift = readTrack(story.headLift, seconds)
  const backLift = Math.max(headLift, 0) * 0.3
  const pushed = pushMoon(seconds - story.secondClap)

  const kid = {
    headLift,
    backLift,
    footSwing: footSwing + pushed * 34,
    look: { x: 0.8, y: -0.5 },
    eyesOpen: Math.max(readTrack(story.eyesOpen, seconds), 0.7 * lookingOut),
    mouthOpen: readTrack(story.mouthOpen, seconds),
    hairLift: clamp(pushed * 1.4, -1, 1),
  }
  const hands = placeHands({ isGettingDark, seconds, headLift, backLift })

  return { ...kid, leftHand: hands.left, rightHand: hands.right }
}

export function placeHands({
  isGettingDark,
  seconds,
  headLift,
  backLift,
}: {
  isGettingDark: boolean
  seconds: number
  headLift: number
  backLift: number
}): { left: KidHand; right: KidHand } {
  const story = pickClapStory(isGettingDark)
  const open = readTrack(story.openHands, seconds)
  const atRest = readTrack(story.handsAtRest, seconds)
  let resting = HANDS_ASLEEP

  if (isGettingDark == false) {
    const eyes = findEyes({ headLift, backLift })

    resting = {
      left: { ...eyes.left, turn: -44 },
      right: { ...eyes.right, turn: -24 },
    }
  }

  return {
    left: mixHands(
      mixHands(HANDS_TOUCH.left, HANDS_OPEN.left, open),
      resting.left,
      atRest,
    ),
    right: mixHands(
      mixHands(HANDS_TOUCH.right, HANDS_OPEN.right, open),
      resting.right,
      atRest,
    ),
  }
}

function mixHands(from: KidHand, to: KidHand, share: number): KidHand {
  return {
    ...mixPoints(from, to, share),
    turn: mix(from.turn, to.turn, share),
  }
}

export function readMoonLook(
  story: ClapStory,
  seconds: number,
): Omit<MoonLook, 'color'> {
  return {
    sunny: readTrack(story.sunny, seconds),
    rays: readTrack(story.rays, seconds),
    eyesOpen: readTrack(story.moonEyes, seconds),
  }
}
