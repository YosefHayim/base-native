import { keepBetween } from '../device/keep-between'
import type { LyingKid } from './clapping-kid'
import { findDrawingSize } from './figure-parts'
import { type MoonLook, type MoonPlace, placeOnMoon } from './moon-bed'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import { mix, mixPoints, readTrack, shake, type Track } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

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
  moonEyes: Track
  sunny: Track
  rays: Track
}

const HANDS_TOUCH = {
  left: { x: 12.6, y: -13.4 },
  right: { x: 10.8, y: -15 },
}

// He swings his arms as far apart as they go.
const HANDS_OPEN = {
  left: { x: 21.5, y: -3 },
  right: { x: -9, y: -17.5 },
}

// One hand on the belly, the other one below the head.
const HANDS_ASLEEP = {
  left: { x: 7, y: 5 },
  right: { x: -9.5, y: 3.6 },
}

// The day is too bright, so both hands go up in front of the head.
const HANDS_AGAINST_SUN = {
  left: { x: -0.6, y: -5 },
  right: { x: -5, y: -7 },
}

// Between the two hands.
const TOUCH = { x: 12.4, y: -15 }

const FIGURE_SCALE = 2.9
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
    // He looks out from behind them for a moment.
    [1.88, 0.6],
    [1.96, 0.6],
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
    y = keepBetween(
      aboveButton,
      ROOM.above * scale,
      height - ROOM.below * scale,
    )
  }

  return {
    middle: {
      x: keepBetween(
        besideButton,
        ROOM.beside * scale,
        width - ROOM.beside * scale,
      ),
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
}: {
  isGettingDark: boolean
  seconds: number
  footSwing: number
}): LyingKid {
  const story = pickClapStory(isGettingDark)
  const headLift = readTrack(story.headLift, seconds)
  const pushed = pushMoon(seconds - story.secondClap)
  const open = readTrack(story.openHands, seconds)
  const atRest = readTrack(story.handsAtRest, seconds)
  const leftClap = mixPoints(HANDS_TOUCH.left, HANDS_OPEN.left, open)
  const rightClap = mixPoints(HANDS_TOUCH.right, HANDS_OPEN.right, open)
  let handsAtRest = HANDS_ASLEEP

  if (isGettingDark == false) {
    handsAtRest = HANDS_AGAINST_SUN
  }

  return {
    headLift,
    backLift: Math.max(headLift, 0) * 0.6,
    footSwing: footSwing + pushed * 34,
    leftHand: mixPoints(leftClap, handsAtRest.left, atRest),
    rightHand: mixPoints(rightClap, handsAtRest.right, atRest),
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
