import {
  isSpringStill,
  type MarkerStrength,
  moveSpring,
  pickMarkerFeel,
  type Spring,
} from './moving-marker-shape'

export interface ShapeFrame {
  left: number
  top: number
  width: number
  height: number
}

// 0 is the button and 1 the panel. Across and down move on their own, so the
// shape opens to the side first and then runs down.
export interface GrowingPose {
  across: Spring
  down: Spring
}

interface GrowingMove {
  pose: GrowingPose
  goal: number
  strength: MarkerStrength
  seconds: number
}

interface GrowingChange {
  from: ShapeFrame
  to: ShapeFrame
  pose: GrowingPose
}

interface PanelChange extends GrowingChange {
  borderWidth: number
}

interface FadeWindow {
  share: number
  startsAt: number
  endsAt: number
}

// The shares run from 0 to 1, so they count as still much earlier than pixels.
const SHARES_PER_STILLNESS = 60

const START_STRIP = 8

export function createRestingGrowth(goal: number): GrowingPose {
  return { across: { at: goal, speed: 0 }, down: { at: goal, speed: 0 } }
}

export function moveGrowth({
  pose,
  goal,
  strength,
  seconds,
}: GrowingMove): GrowingPose {
  const { across, down } = pickGrowthPull(goal, strength)

  return {
    across: moveSpring({ spring: pose.across, goal, ...across, seconds }),
    down: moveSpring({ spring: pose.down, goal, ...down, seconds }),
  }
}

// On the way back it runs up first and closes to the side last. It must not
// pass the button, or the button's own words would be cut off.
function pickGrowthPull(goal: number, strength: MarkerStrength) {
  if (goal == 0) {
    return {
      across: { stiffness: 1500, damping: 1 },
      down: { stiffness: 2100, damping: 1 },
    }
  }

  const { leading, following } = pickMarkerFeel(strength)

  return { across: leading, down: following }
}

export function isGrowthStill(pose: GrowingPose, goal: number): boolean {
  return isShareStill(pose.across, goal) && isShareStill(pose.down, goal)
}

function isShareStill(share: Spring, goal: number): boolean {
  const spring = {
    at: share.at * SHARES_PER_STILLNESS,
    speed: share.speed * SHARES_PER_STILLNESS,
  }

  return isSpringStill(spring, goal * SHARES_PER_STILLNESS)
}

export function readGrowingFrame({
  from,
  to,
  pose,
}: GrowingChange): ShapeFrame {
  const across = pose.across.at
  const down = pose.down.at

  return {
    left: mix(from.left, to.left, across),
    top: mix(from.top, to.top, down),
    width: Math.max(mix(from.width, to.width, across), 0),
    height: Math.max(mix(from.height, to.height, down), 0),
  }
}

// The plate opens while the words in it stand still in the window.
export function readPanelPicture({ from, to, pose, borderWidth }: PanelChange) {
  const startFrame = readStartFrame(from, to)
  const plateFrame = readGrowingFrame({ from: startFrame, to, pose })
  const plateShare = readFade({
    share: pose.across.at,
    startsAt: 0,
    endsAt: 0.3,
  })
  const wordsShare = readFade({
    share: pose.down.at,
    startsAt: 0,
    endsAt: 0.8,
  })

  return {
    plateFrame,
    plateShare,
    wordsPlace: {
      left: to.left - plateFrame.left - borderWidth,
      top: to.top - plateFrame.top - borderWidth,
    },
    wordsShare,
  }
}

// So little is left of the closing panel that nobody misses it.
export function isPictureGone(pose: GrowingPose): boolean {
  return pose.across.at < 0.03 && pose.down.at < 0.03
}

// A panel beside its button starts as a thin strip along the edge they share, so
// the button keeps its words. A panel over its button starts as the button.
export function readStartFrame(from: ShapeFrame, to: ShapeFrame): ShapeFrame {
  const fromBottom = from.top + from.height
  const fromRight = from.left + from.width
  const strip = Math.min(START_STRIP, from.width, from.height)

  if (to.top >= fromBottom) {
    return { ...from, top: fromBottom - strip, height: strip }
  }

  if (to.top + to.height <= from.top) {
    return { ...from, height: strip }
  }

  if (to.left >= fromRight) {
    return { ...from, left: fromRight - strip, width: strip }
  }

  if (to.left + to.width <= from.left) {
    return { ...from, width: strip }
  }

  return from
}

export function readFade({ share, startsAt, endsAt }: FadeWindow): number {
  const faded = (share - startsAt) / (endsAt - startsAt)

  return Math.min(Math.max(faded, 0), 1)
}

export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}
