import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface Spring {
  at: number
  speed: number
}

interface SpringMove {
  spring: Spring
  goal: number
  stiffness: number
  damping: number
  seconds: number
}

// Where the knot belongs: `place` runs from 0 (your price) to 1 (their price),
// `pulledDown` is how many pixels a finger pulls it off its line.
export interface RopeGoal {
  place: number
  pulledDown: number
  isHeld: boolean
}

export interface RopePose {
  place: Spring
  pulledDown: Spring
  slack: Spring
  swing: Spring
}

interface RopeMove {
  pose: RopePose
  goal: RopeGoal
  seconds: number
}

interface RopeWait {
  pose: RopePose
  goal: RopeGoal
  isMotionReduced: boolean
}

interface RopePoint {
  across: number
  down: number
}

export interface RopeShape {
  knot: RopePoint
  yourMiddle: RopePoint
  theirMiddle: RopePoint
  path: string
}

interface RopeEnds {
  from: RopePoint
  to: RopePoint
  sag: number
}

export const PEG_DOWN = 36
export const PEG_ACROSS = 13

export function useRopePose({ place, pulledDown, isHeld }: RopeGoal): RopePose {
  const isMotionReduced = useReducedMotion()
  const lastFrameTime = useRef<number | null>(null)
  const [pose, setPose] = useState(function startAtRest() {
    return createRestingPose({ place, pulledDown, isHeld })
  })

  useEffect(
    function moveUntilStill() {
      const goal = { place, pulledDown, isHeld }

      if (needsNextFrame({ pose, goal, isMotionReduced }) == false) {
        lastFrameTime.current = null
        return
      }

      const nextFrame = requestAnimationFrame(function drawFrame(frameTime) {
        const seconds = readFrameSeconds(lastFrameTime.current, frameTime)

        lastFrameTime.current = frameTime
        setPose(movePose({ pose, goal, seconds }))
      })

      return function skipFrame() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [pose, place, pulledDown, isHeld, isMotionReduced],
  )

  if (isMotionReduced) {
    return createRestingPose({ place, pulledDown, isHeld })
  }

  return pose
}

export function needsNextFrame({
  pose,
  goal,
  isMotionReduced,
}: RopeWait): boolean {
  return isMotionReduced == false && isAtRest(pose, goal) == false
}

export function createRestingPose(goal: RopeGoal): RopePose {
  return {
    place: { at: goal.place, speed: 0 },
    pulledDown: { at: goal.pulledDown, speed: 0 },
    slack: { at: pickSlack(goal.isHeld), speed: 0 },
    swing: { at: 0, speed: 0 },
  }
}

export function movePose({ pose, goal, seconds }: RopeMove): RopePose {
  const place = moveKnot({ pose, goal, seconds })
  const lean = place.speed * LEAN_BY_SPEED

  return {
    place,
    pulledDown: movePulledDown({ pose, goal, seconds }),
    slack: moveSpring({
      spring: pose.slack,
      goal: pickSlack(goal.isHeld),
      stiffness: 420,
      damping: 13,
      seconds,
    }),
    swing: moveSpring({
      spring: pose.swing,
      goal: Math.min(MOST_LEAN, Math.max(-MOST_LEAN, lean)),
      stiffness: 110,
      damping: 8.5,
      seconds,
    }),
  }
}

export function isAtRest(pose: RopePose, goal: RopeGoal): boolean {
  return (
    isStill(pose.place, goal.place, 0.0005) &&
    isStill(pose.pulledDown, goal.pulledDown, 0.05) &&
    isStill(pose.slack, pickSlack(goal.isHeld), 0.004) &&
    isStill(pose.swing, 0, 0.05)
  )
}

// Every pixel further moves the knot less, like a rope that gets tighter.
export function resistPull(movedDown: number): number {
  return (
    (MOST_PULLED_DOWN * movedDown) / (MOST_PULLED_DOWN + Math.abs(movedDown))
  )
}

// The knot stops short of the pegs, so its tag stays inside the control.
export function readShareOfWidth(place: number): number {
  return KNOT_MARGIN + place * (1 - KNOT_MARGIN * 2)
}

export function readPlaceAtShare(shareOfWidth: number): number {
  return (shareOfWidth - KNOT_MARGIN) / (1 - KNOT_MARGIN * 2)
}

// The side that has to come further has the tighter rope.
export function shapeRope(pose: RopePose, width: number): RopeShape {
  const share = readShareOfWidth(pose.place.at)
  const slack = pose.slack.at
  const hang = MOST_HANG * 4 * share * (1 - share)

  const yourPeg = { across: PEG_ACROSS, down: PEG_DOWN }
  const theirPeg = { across: width - PEG_ACROSS, down: PEG_DOWN }
  const knot = {
    across: width * share,
    down: PEG_DOWN + hang * (0.45 + 0.55 * slack) + pose.pulledDown.at,
  }

  const yourRope = { from: yourPeg, to: knot, sag: readSag(share, slack) }
  const theirRope = { from: knot, to: theirPeg, sag: readSag(1 - share, slack) }

  return {
    knot,
    yourMiddle: readRopeMiddle(yourRope),
    theirMiddle: readRopeMiddle(theirRope),
    path: `M${writePoint(yourPeg)} ${writeCurve(yourRope)} ${writeCurve(theirRope)}`,
  }
}

const KNOT_MARGIN = 0.14
const MOST_HANG = 28
const MOST_SAG = 27
const MOST_PULLED_DOWN = 30
const MOST_LEAN = 16
const LEAN_BY_SPEED = 14
const HELD_SLACK = 0.12
const LONGEST_FRAME_SECONDS = 1 / 30
const USUAL_FRAME_SECONDS = 1 / 60

function readFrameSeconds(lastTime: number | null, frameTime: number): number {
  if (lastTime == null || frameTime <= lastTime) {
    return USUAL_FRAME_SECONDS
  }

  const seconds = (frameTime - lastTime) / 1000

  return Math.min(LONGEST_FRAME_SECONDS, seconds)
}

function moveKnot({ pose, goal, seconds }: RopeMove): Spring {
  if (goal.isHeld) {
    return followFinger(pose.place, goal.place, seconds)
  }

  return moveSpring({
    spring: pose.place,
    goal: goal.place,
    stiffness: 210,
    damping: 21,
    seconds,
  })
}

function movePulledDown({ pose, goal, seconds }: RopeMove): Spring {
  if (goal.isHeld) {
    return followFinger(pose.pulledDown, goal.pulledDown, seconds)
  }

  return moveSpring({
    spring: pose.pulledDown,
    goal: goal.pulledDown,
    stiffness: 340,
    damping: 13,
    seconds,
  })
}

function followFinger(spring: Spring, finger: number, seconds: number): Spring {
  return { at: finger, speed: (finger - spring.at) / seconds }
}

function moveSpring(move: SpringMove): Spring {
  const { spring, goal, stiffness, damping, seconds } = move
  const push = (goal - spring.at) * stiffness - spring.speed * damping
  const speed = spring.speed + push * seconds

  return { at: spring.at + speed * seconds, speed }
}

function isStill(spring: Spring, goal: number, tolerance: number): boolean {
  const distance = Math.abs(spring.at - goal)
  const speed = Math.abs(spring.speed)

  return distance < tolerance && speed < tolerance * 10
}

function pickSlack(isHeld: boolean): number {
  if (isHeld) {
    return HELD_SLACK
  }

  return 1
}

function readSag(lengthShare: number, slack: number): number {
  return MOST_SAG * Math.sqrt(lengthShare) * (1 - lengthShare) * slack
}

function readRopeMiddle({ from, to, sag }: RopeEnds): RopePoint {
  return {
    across: (from.across + to.across) / 2,
    down: (from.down + to.down) / 2 + sag,
  }
}

// A curve passes halfway between its bend point and the straight line.
function writeCurve(rope: RopeEnds): string {
  const middle = readRopeMiddle(rope)
  const bend = { across: middle.across, down: middle.down + rope.sag }

  return `Q${writePoint(bend)} ${writePoint(rope.to)}`
}

function writePoint({ across, down }: RopePoint): string {
  return `${across.toFixed(2)} ${down.toFixed(2)}`
}
