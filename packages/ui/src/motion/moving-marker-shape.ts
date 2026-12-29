export type MarkerStrength = 'classic' | 'calm' | 'soft' | 'lively'

export interface Spring {
  at: number
  speed: number
}

export interface MarkerFrame {
  left: number
  width: number
}

export interface MarkerGoal {
  left: number
  right: number
  // The width it has when nothing pulls or squeezes it.
  restingWidth: number
  held: boolean
}

type MarkerEdge = 'left' | 'right'

// The two edges move on their own, and that is what stretches the marker.
export interface MarkerPose {
  left: Spring
  right: Spring
  restingWidth: Spring
  lift: Spring
  leadingEdge: MarkerEdge
}

interface MarkerBox {
  left: number
  width: number
  height: number
  lift: number
}

interface SpringMove {
  spring: Spring
  goal: number
  stiffness: number
  // 1 stops without passing the goal, less than 1 passes it a little.
  damping: number
  seconds: number
}

interface MarkerMove {
  pose: MarkerPose
  goal: MarkerGoal
  strength: MarkerStrength
  seconds: number
}

interface MarkerDrawing {
  pose: MarkerPose
  thickness: number
  strength: MarkerStrength
}

interface EdgePull {
  pose: MarkerPose
  goal: MarkerGoal
  strength: MarkerStrength
  leadingEdge: MarkerEdge
  edge: MarkerEdge
}

interface FingerPlace {
  center: number
  frames: readonly MarkerFrame[]
}

const STEP_SECONDS = 1 / 240
const LONGEST_FRAME_SECONDS = 1 / 20

const FAR_AWAY = 6
const CUSHION = 7
const STILL_DISTANCE = 0.05
const STILL_SPEED = 2

const MOST_SQUEEZE_SHARE = 0.16
// A small thumb rises less, or it would fill its whole track.
const MOST_LIFT_SHARE = 0.06

const FRONT_GIVES = 1
const BACK_GIVES_SHARE = 0.14
const MOST_BACK_GIVES = 9

export function moveSpring({
  spring,
  goal,
  stiffness,
  damping,
  seconds,
}: SpringMove): Spring {
  const friction = 2 * damping * Math.sqrt(stiffness)

  let { at, speed } = spring
  let secondsLeft = Math.min(seconds, LONGEST_FRAME_SECONDS)

  // Small steps keep a stiff spring from shooting past its goal on a slow phone.
  while (secondsLeft > 0) {
    const step = Math.min(secondsLeft, STEP_SECONDS)
    const push = (goal - at) * stiffness - speed * friction

    speed += push * step
    at += speed * step
    secondsLeft -= step
  }

  return { at, speed }
}

export function isSpringStill(spring: Spring, goal: number): boolean {
  const isThere = Math.abs(spring.at - goal) < STILL_DISTANCE
  const isSlow = Math.abs(spring.speed) < STILL_SPEED

  return isThere && isSlow
}

export function pickMarkerFeel(strength: MarkerStrength) {
  switch (strength) {
    // It slides as it is, without stretching or rising.
    case 'classic':
      return {
        leading: { stiffness: 620, damping: 1 },
        following: { stiffness: 620, damping: 1 },
        mostStretch: 0.001,
        thinning: 0,
        lift: 0,
      }

    case 'calm':
      return {
        leading: { stiffness: 620, damping: 0.88 },
        following: { stiffness: 380, damping: 1 },
        mostStretch: 0.35,
        thinning: 0.3,
        lift: 1,
      }

    case 'soft':
      return {
        leading: { stiffness: 560, damping: 0.76 },
        following: { stiffness: 250, damping: 0.96 },
        mostStretch: 0.55,
        thinning: 0.4,
        lift: 1.5,
      }

    case 'lively':
      return {
        leading: { stiffness: 520, damping: 0.6 },
        following: { stiffness: 170, damping: 0.86 },
        mostStretch: 0.85,
        thinning: 0.5,
        lift: 2,
      }
  }
}

export function createRestingMarker(goal: MarkerGoal): MarkerPose {
  return {
    left: { at: goal.left, speed: 0 },
    right: { at: goal.right, speed: 0 },
    restingWidth: { at: goal.restingWidth, speed: 0 },
    lift: { at: pickLift(goal.held), speed: 0 },
    leadingEdge: 'right',
  }
}

export function moveMarker({
  pose,
  goal,
  strength,
  seconds,
}: MarkerMove): MarkerPose {
  const leadingEdge = pickLeadingEdge(pose, goal)
  const isLifted = goal.held || isFarAway(pose, goal)
  const edges = { pose, goal, strength, leadingEdge }

  const leftPull = pickPull({ ...edges, edge: 'left' })
  const rightPull = pickPull({ ...edges, edge: 'right' })

  return {
    left: moveSpring({
      spring: pose.left,
      goal: goal.left,
      ...leftPull,
      seconds,
    }),
    right: moveSpring({
      spring: pose.right,
      goal: goal.right,
      ...rightPull,
      seconds,
    }),
    restingWidth: moveSpring({
      spring: pose.restingWidth,
      goal: goal.restingWidth,
      stiffness: 380,
      damping: 1,
      seconds,
    }),
    lift: moveSpring({
      spring: pose.lift,
      goal: pickLift(isLifted),
      stiffness: 420,
      damping: 1,
      seconds,
    }),
    leadingEdge,
  }
}

export function isMarkerStill(pose: MarkerPose, goal: MarkerGoal): boolean {
  return (
    isSpringStill(pose.left, goal.left) &&
    isSpringStill(pose.right, goal.right) &&
    isSpringStill(pose.restingWidth, goal.restingWidth) &&
    Math.abs(pose.lift.at - pickLift(goal.held)) < 0.01
  )
}

// Longer makes it thinner, shorter makes it thicker, so it keeps its volume.
export function readMarkerBox({
  pose,
  thickness,
  strength,
}: MarkerDrawing): MarkerBox {
  const feel = pickMarkerFeel(strength)
  const restingWidth = Math.max(pose.restingWidth.at, 1)
  const center = (pose.left.at + pose.right.at) / 2
  const stretch = pose.right.at - pose.left.at - restingWidth

  let mostChange = restingWidth * feel.mostStretch

  if (stretch < 0) {
    mostChange = restingWidth * MOST_SQUEEZE_SHARE
  }

  const shownWidth = restingWidth + limitSoftly(stretch, mostChange)
  const shownHeight = thickness * (restingWidth / shownWidth) ** feel.thinning

  const lift = Math.max(pose.lift.at, 0)
  const liftedBy = lift * Math.min(feel.lift, thickness * MOST_LIFT_SHARE)

  return {
    left: center - shownWidth / 2 - liftedBy,
    width: shownWidth + liftedBy * 2,
    height: shownHeight + liftedBy * 2,
    lift,
  }
}

// Under a finger the marker changes its width on the way from one choice to the
// next. Past the last choice the front edge stops and the back runs into it.
export function readHeldGoal({ center, frames }: FingerPlace): MarkerGoal {
  const centers = frames.map(readFrameCenter)
  const firstCenter = Math.min(...centers)
  const lastCenter = Math.max(...centers)
  const keptCenter = Math.min(Math.max(center, firstCenter), lastCenter)
  const pastTheEnd = center - keptCenter

  const restingWidth = readWidthAt({ center: keptCenter, frames })
  const backGives = Math.min(restingWidth * BACK_GIVES_SHARE, MOST_BACK_GIVES)
  const front = limitSoftly(pastTheEnd, FRONT_GIVES)
  const back = limitSoftly(pastTheEnd, backGives)

  const left = keptCenter - restingWidth / 2
  const right = keptCenter + restingWidth / 2

  if (pastTheEnd > 0) {
    return {
      left: left + back,
      right: right + front,
      restingWidth,
      held: true,
    }
  }

  return { left: left + front, right: right + back, restingWidth, held: true }
}

export function readRestingGoal(frame: MarkerFrame, held: boolean): MarkerGoal {
  return {
    left: frame.left,
    right: frame.left + frame.width,
    restingWidth: frame.width,
    held,
  }
}

export function findNearestFrame<Frame extends MarkerFrame>(
  frames: readonly Frame[],
  center: number,
): Frame | undefined {
  const fromNearToFar = [...frames].sort(function compareDistance(one, other) {
    const oneDistance = Math.abs(readFrameCenter(one) - center)
    const otherDistance = Math.abs(readFrameCenter(other) - center)

    return oneDistance - otherDistance
  })

  return fromNearToFar[0]
}

export function readFrameCenter(frame: MarkerFrame): number {
  return frame.left + frame.width / 2
}

function readWidthAt({ center, frames }: FingerPlace): number {
  const before = frames.filter(function isBefore(frame) {
    return readFrameCenter(frame) <= center
  })
  const after = frames.filter(function isAfter(frame) {
    return readFrameCenter(frame) > center
  })
  const lastBefore = findNearestFrame(before, center)
  const firstAfter = findNearestFrame(after, center)

  if (lastBefore == null) {
    return 0
  }

  if (firstAfter == null) {
    return lastBefore.width
  }

  const wayBetween = readFrameCenter(firstAfter) - readFrameCenter(lastBefore)
  const share = (center - readFrameCenter(lastBefore)) / wayBetween

  return lastBefore.width + (firstAfter.width - lastBefore.width) * share
}

function pickPull({ pose, goal, strength, leadingEdge, edge }: EdgePull) {
  const feel = pickMarkerFeel(strength)
  const isLeading = edge == leadingEdge

  if (goal.held && isLeading) {
    return { stiffness: 5200, damping: 0.9 }
  }

  if (goal.held) {
    return { stiffness: 1900, damping: 1 }
  }

  if (isLeading == false) {
    return feel.following
  }

  // Past its goal it meets a cushion, so a long way does not end in a big swing.
  if (hasPassedGoal(pose, goal)) {
    return {
      stiffness: feel.leading.stiffness * CUSHION,
      damping: feel.leading.damping,
    }
  }

  return feel.leading
}

function hasPassedGoal(pose: MarkerPose, goal: MarkerGoal): boolean {
  if (pose.leadingEdge == 'right') {
    return pose.right.at > goal.right
  }

  return pose.left.at < goal.left
}

function pickLeadingEdge(pose: MarkerPose, goal: MarkerGoal): MarkerEdge {
  const wayLeft = readWayLeft(pose, goal)

  // Close to the goal the edges keep their jobs, or the landing would flicker.
  if (Math.abs(wayLeft) < 1) {
    return pose.leadingEdge
  }

  if (wayLeft > 0) {
    return 'right'
  }

  return 'left'
}

function readWayLeft(pose: MarkerPose, goal: MarkerGoal): number {
  const goalCenter = (goal.left + goal.right) / 2
  const center = (pose.left.at + pose.right.at) / 2

  return goalCenter - center
}

function isFarAway(pose: MarkerPose, goal: MarkerGoal): boolean {
  return Math.abs(readWayLeft(pose, goal)) > FAR_AWAY
}

function pickLift(isLifted: boolean): number {
  if (isLifted) {
    return 1
  }

  return 0
}

// Follows at first and then less and less, up to `most` in either direction.
export function limitSoftly(distance: number, most: number): number {
  return most * Math.tanh(distance / most)
}
