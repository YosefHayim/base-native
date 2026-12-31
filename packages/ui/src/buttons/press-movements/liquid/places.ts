import { LIQUID_FEEL, type LiquidBox } from '../../../motion/liquid-body'
import { moveSpring, type Spring } from '../../../motion/moving-marker-shape'
import type { ButtonNudge } from '../press-movement'

// How the plate of a button gives way like a liquid. All places are measured in
// points from the side where reading starts, so right to left needs no numbers.

export interface ButtonBox {
  width: number
  height: number
  corner: number
}

export interface LiquidGoal {
  isPressed: boolean
  isDisabled: boolean
  height: number
  nudge: ButtonNudge
  // An icon alone and a ghost button stay as tall as they are.
  canLieFlat: boolean
}

const SPRING_NAMES = [
  'press',
  'startNod',
  'endNod',
  'swell',
  'flat',
  'fill',
  'label',
] as const

type SpringName = (typeof SPRING_NAMES)[number]

export interface LiquidPose {
  springs: Record<SpringName, Spring>
  isDisabled: boolean
  // Since the button was disabled or enabled.
  secondsSinceChange: number
  nudgeNumber: number
}

interface LiquidFrame {
  pose: LiquidPose
  goal: LiquidGoal
  seconds: number
}

interface SpringAim {
  goal: number
  stiffness: number
  damping: number
}

// The movement was drawn at this height. Smaller buttons move by smaller steps.
const DRAWN_HEIGHT = 44
const FLAT_BY = 6
const LONGEST_WAIT_SECONDS = 0.16
const LONGEST_FRAME_SECONDS = 1 / 20
const LONG_AGO_SECONDS = 60

const NOD_FEEL = {
  start: { stiffness: 620, damping: 0.42 },
  end: { stiffness: 950, damping: 0.34 },
}

export function readSize(height: number): number {
  return height / DRAWN_HEIGHT
}

// How much lower a disabled button is.
export function readFlatDepth(height: number): number {
  return FLAT_BY * readSize(height)
}

export function createRestingPose(goal: LiquidGoal): LiquidPose {
  const pose: LiquidPose = {
    springs: {
      press: standAt(0),
      startNod: standAt(0),
      endNod: standAt(0),
      swell: standAt(0),
      flat: standAt(0),
      fill: standAt(0),
      label: standAt(0),
    },
    isDisabled: goal.isDisabled,
    secondsSinceChange: LONG_AGO_SECONDS,
    nudgeNumber: goal.nudge.number,
  }

  for (const name of SPRING_NAMES) {
    pose.springs[name] = standAt(aimSpring(name, pose, goal).goal)
  }

  return pose
}

export function moveLiquid({ pose, goal, seconds }: LiquidFrame): LiquidPose {
  const frameSeconds = Math.min(seconds, LONGEST_FRAME_SECONDS)
  const changed = startChange(pose, goal)
  const nudged = nudgeLiquid(changed, goal)
  const current = {
    ...nudged,
    secondsSinceChange: nudged.secondsSinceChange + frameSeconds,
  }
  const springs = { ...nudged.springs }

  for (const name of SPRING_NAMES) {
    springs[name] = moveSpring({
      spring: springs[name],
      ...aimSpring(name, current, goal),
      seconds: frameSeconds,
    })
  }

  return { ...current, springs }
}

export function isLiquidStill(pose: LiquidPose, goal: LiquidGoal): boolean {
  if (pose.isDisabled != goal.isDisabled) {
    return false
  }

  if (pose.nudgeNumber != goal.nudge.number) {
    return false
  }

  if (pose.secondsSinceChange < LONGEST_WAIT_SECONDS) {
    return false
  }

  return SPRING_NAMES.every(function isThere(name) {
    return isSpringThere(pose.springs[name], aimSpring(name, pose, goal).goal)
  })
}

export function isSpringThere(spring: Spring, goal: number): boolean {
  return Math.abs(spring.at - goal) < 0.01 && Math.abs(spring.speed) < 0.5
}

export function readCorner(box: ButtonBox, roundness: number): number {
  const halfCircle = box.height / 2
  const corner = box.corner + (halfCircle - box.corner) * roundness

  return Math.min(Math.max(corner, 0), halfCircle)
}

// The outline of the plate now.
export function readLiquidBody(pose: LiquidPose, box: ButtonBox): LiquidBox {
  const { springs } = pose
  const swell = springs.swell.at
  const pressedOut = Math.max(springs.press.at, 0) * 1.5 * readSize(box.height)
  const bulge = pressedOut + swell

  return {
    left: springs.startNod.at - bulge,
    right: box.width + springs.endNod.at + bulge,
    // It lies on the ground, so it only gets lower from above.
    top: springs.flat.at - swell * 0.6,
    bottom: box.height + swell * 0.6,
    leftCorner: box.corner,
    rightCorner: box.corner,
  }
}

// The label takes its new color while nobody sees it.
function startChange(pose: LiquidPose, goal: LiquidGoal): LiquidPose {
  if (pose.isDisabled == goal.isDisabled) {
    return pose
  }

  const springs = { ...pose.springs, label: standAt(0) }

  if (goal.isDisabled == false) {
    springs.flat = kick(springs.flat, -90 * readSize(goal.height))
  }

  return {
    ...pose,
    springs,
    isDisabled: goal.isDisabled,
    secondsSinceChange: 0,
  }
}

function nudgeLiquid(pose: LiquidPose, goal: LiquidGoal): LiquidPose {
  if (pose.nudgeNumber == goal.nudge.number) {
    return pose
  }

  const size = readSize(goal.height)
  const springs = { ...pose.springs }

  switch (goal.nudge.kind) {
    case 'refusal':
      springs.startNod = kick(springs.startNod, 95 * size)
      springs.endNod = kick(springs.endNod, 95 * size)
      break

    case 'drop-out':
      springs.swell = kick(springs.swell, -30 * size)
      break

    case 'drop-in':
      springs.swell = kick(springs.swell, 70 * size)
      break
  }

  return { ...pose, springs, nudgeNumber: goal.nudge.number }
}

function aimSpring(
  name: SpringName,
  pose: LiquidPose,
  goal: LiquidGoal,
): SpringAim {
  switch (name) {
    case 'press':
      if (goal.isPressed) {
        return { goal: 1, ...LIQUID_FEEL.held }
      }

      return { goal: 0, ...LIQUID_FEEL.soft }

    case 'startNod':
      return { goal: 0, ...NOD_FEEL.start }

    case 'endNod':
      return { goal: 0, ...NOD_FEEL.end }

    case 'swell':
      return { goal: 0, ...LIQUID_FEEL.sway }

    case 'flat':
      if (goal.isDisabled && goal.canLieFlat) {
        return { goal: readFlatDepth(goal.height), ...LIQUID_FEEL.following }
      }

      return { goal: 0, ...LIQUID_FEEL.soft }

    // The color runs out of a disabled button.
    case 'fill':
      if (goal.isDisabled) {
        return { goal: 0, ...LIQUID_FEEL.following }
      }

      return { goal: 1, ...LIQUID_FEEL.following }

    case 'label':
      if (goal.isDisabled) {
        return showAfter(0.13, pose.secondsSinceChange)
      }

      return showAfter(0.05, pose.secondsSinceChange)
  }
}

export function showAfter(after: number, seconds: number): SpringAim {
  if (seconds < after) {
    return { goal: 0, ...LIQUID_FEEL.gone }
  }

  return { goal: 1, ...LIQUID_FEEL.back }
}

export function kick(spring: Spring, speed: number): Spring {
  return { at: spring.at, speed: spring.speed + speed }
}

export function standAt(at: number): Spring {
  return { at, speed: 0 }
}
