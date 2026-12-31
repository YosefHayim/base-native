import {
  findNeck,
  keepShare,
  LIQUID_FEEL,
  type LiquidBox,
  type LiquidNeck,
} from '../../motion/liquid-body'
import { moveSpring, type Spring } from '../../motion/moving-marker-shape'
import {
  type ButtonBox,
  isSpringThere,
  readCorner,
  readSize,
  showAfter,
  standAt,
} from '../press-movements/liquid/places'

// How a button comes apart into two answers, and becomes one again. All places
// are measured in points from the side where reading starts.

// Two answers need more room than one button. They grow over its end, or over
// its start where the screen ends.
export interface AnswerPlaces {
  start: number
  // The end of the first answer and the start of the second one.
  firstEnd: number
  secondStart: number
  end: number
}

export interface AnswersGoal {
  isAsking: boolean
  // A finger is on one of the answers.
  isPressed: boolean
  box: ButtonBox
  places: AnswerPlaces
}

const SPRING_NAMES = [
  'start',
  'end',
  'firstEnd',
  'secondStart',
  'innerRoundness',
  'press',
  'colors',
  'tip',
  'words',
  'label',
] as const

type SpringName = (typeof SPRING_NAMES)[number]

export interface AnswersPose {
  springs: Record<SpringName, Spring>
  isAsking: boolean
  secondsInMoment: number
  // Two bodies, or two with a neck between them.
  isSplit: boolean
  hasNeck: boolean
}

interface AnswersFrame {
  pose: AnswersPose
  goal: AnswersGoal
  seconds: number
}

interface SpringAim {
  goal: number
  stiffness: number
  damping: number
}

const ANSWER_GAP = 10
const NECK_LENGTH = 6.6
const JOINING_SECONDS = 0.14
const JOIN_WAIT_SECONDS = 0.056
const LONGEST_WAIT_SECONDS = 0.16
const LONGEST_FRAME_SECONDS = 1 / 20
const LONG_AGO_SECONDS = 60

interface AnswerWidths {
  box: ButtonBox
  first: number
  second: number
  // How far the button may grow before the screen ends.
  roomAtEnd: number
}

// A wide button gives each answer its share. A narrow one grows, over its end
// where there is room, and over its start for the rest.
export function placeAnswers({
  box,
  first,
  second,
  roomAtEnd,
}: AnswerWidths): AnswerPlaces {
  const gap = ANSWER_GAP * readSize(box.height)
  const missing = Math.max(first + gap + second - box.width, 0)
  const grownAtEnd = Math.min(missing, Math.max(roomAtEnd, 0))
  const start = grownAtEnd - missing
  const end = box.width + grownAtEnd
  const roomForWords = end - start - gap
  const firstWidth = (roomForWords * first) / (first + second)

  return {
    start,
    firstEnd: start + firstWidth,
    secondStart: start + firstWidth + gap,
    end,
  }
}

export function createAnswersPose(goal: AnswersGoal): AnswersPose {
  const pose: AnswersPose = {
    springs: {
      start: standAt(0),
      end: standAt(0),
      firstEnd: standAt(0),
      secondStart: standAt(0),
      innerRoundness: standAt(0),
      press: standAt(0),
      colors: standAt(0),
      tip: standAt(0),
      words: standAt(0),
      label: standAt(0),
    },
    isAsking: goal.isAsking,
    secondsInMoment: LONG_AGO_SECONDS,
    isSplit: goal.isAsking,
    hasNeck: false,
  }

  for (const name of SPRING_NAMES) {
    pose.springs[name] = standAt(aimSpring(name, pose, goal).goal)
  }

  return pose
}

export function moveAnswers({
  pose,
  goal,
  seconds,
}: AnswersFrame): AnswersPose {
  const frameSeconds = Math.min(seconds, LONGEST_FRAME_SECONDS)
  const started = startMoment(pose, goal)
  const current = {
    ...started,
    secondsInMoment: started.secondsInMoment + frameSeconds,
  }
  const springs = { ...started.springs }

  for (const name of SPRING_NAMES) {
    springs[name] = moveSpring({
      spring: springs[name],
      ...aimSpring(name, current, goal),
      seconds: frameSeconds,
    })
  }

  return tearOrJoin({ ...current, springs }, goal)
}

export function areAnswersStill(pose: AnswersPose, goal: AnswersGoal): boolean {
  if (pose.isAsking != goal.isAsking || pose.isSplit != goal.isAsking) {
    return false
  }

  if (pose.secondsInMoment < JOINING_SECONDS + LONGEST_WAIT_SECONDS) {
    return false
  }

  return SPRING_NAMES.every(function isThere(name) {
    return isSpringThere(pose.springs[name], aimSpring(name, pose, goal).goal)
  })
}

// The outline of the two bodies together.
export function readAnswersBody(pose: AnswersPose, box: ButtonBox): LiquidBox {
  const { press, start, end } = pose.springs
  const bulge = Math.max(press.at, 0) * 1.5 * readSize(box.height)

  return {
    left: start.at - bulge,
    right: box.width + end.at + bulge,
    top: 0,
    bottom: box.height,
    leftCorner: box.corner,
    rightCorner: box.corner,
  }
}

// One body again, as wide as the button, so the button can take its place.
export function isWhole(pose: AnswersPose): boolean {
  if (pose.isAsking || pose.isSplit) {
    return false
  }

  const { start, end } = pose.springs

  return Math.abs(start.at) < 0.5 && Math.abs(end.at) < 0.5
}

export function findAnswerNeck(
  pose: AnswersPose,
  box: ButtonBox,
): LiquidNeck | null {
  const size = readSize(box.height)
  const gap = readGap(pose)
  const corner = readCorner(box, pose.springs.innerRoundness.at)

  if (pose.hasNeck == false || gap >= NECK_LENGTH * size) {
    return null
  }

  const open = keepShare(gap / (6.3 * size))

  return findNeck({
    near: {
      edge: pose.springs.firstEnd.at,
      half: box.height / 2,
      corner,
    },
    farCenter: pose.springs.secondStart.at + corner,
    farRadius: corner,
    hollow: (3.4 + 600 * (1 - open) ** 6) * size,
  })
}

function startMoment(pose: AnswersPose, goal: AnswersGoal): AnswersPose {
  if (pose.isAsking == goal.isAsking) {
    return pose
  }

  const springs = { ...pose.springs }

  if (goal.isAsking) {
    // The finger has just left the button.
    springs.press = standAt(1)
    springs.label = standAt(0)
  }

  if (goal.isAsking && pose.isSplit == false) {
    const tear = goal.places.firstEnd + 4 * readSize(goal.box.height)

    springs.firstEnd = standAt(tear)
    springs.secondStart = standAt(tear)
    springs.innerRoundness = standAt(1)
    springs.tip = standAt(0)
  }

  return {
    springs,
    isAsking: goal.isAsking,
    secondsInMoment: 0,
    isSplit: pose.isSplit || goal.isAsking,
    hasNeck: true,
  }
}

// The answers get their own colors only once they are two, and they are one
// again when nothing is left between them.
function tearOrJoin(pose: AnswersPose, goal: AnswersGoal): AnswersPose {
  if (pose.isSplit == false) {
    return pose
  }

  const gap = readGap(pose)

  if (goal.isAsking == false) {
    return { ...pose, isSplit: gap > 0.2 }
  }

  if (pose.hasNeck == false || findAnswerNeck(pose, goal.box) != null) {
    return pose
  }

  const springs = { ...pose.springs, tip: standAt(gap / 2) }

  return { ...pose, springs, hasNeck: false }
}

function readGap({ springs }: AnswersPose): number {
  return springs.secondStart.at - springs.firstEnd.at
}

function aimSpring(
  name: SpringName,
  pose: AnswersPose,
  goal: AnswersGoal,
): SpringAim {
  const { isAsking, box, places } = goal
  const size = readSize(box.height)
  const isApart = isAsking && pose.hasNeck == false
  // At first the halves only run together. The body gets narrower after that.
  const isJoining = isAsking == false && pose.secondsInMoment < JOINING_SECONDS

  switch (name) {
    case 'start':
      if (isAsking || isJoining) {
        return { goal: places.start, ...LIQUID_FEEL.leading }
      }

      return { goal: 0, ...LIQUID_FEEL.leading }

    case 'end':
      if (isAsking || isJoining) {
        return { goal: places.end - box.width, ...LIQUID_FEEL.leading }
      }

      return { goal: 0, ...LIQUID_FEEL.leading }

    case 'firstEnd':
      if (pose.isSplit && isAsking == false) {
        return joinAt(places.firstEnd + 6 * size, pose.springs.firstEnd, pose)
      }

      return { goal: places.firstEnd, ...LIQUID_FEEL.following }

    case 'secondStart':
      if (pose.isSplit && isAsking == false) {
        return joinAt(
          places.firstEnd + 3 * size,
          pose.springs.secondStart,
          pose,
        )
      }

      return { goal: places.secondStart, ...LIQUID_FEEL.following }

    case 'innerRoundness':
      if (isApart) {
        return { goal: 0, ...LIQUID_FEEL.following }
      }

      return { goal: 1, ...LIQUID_FEEL.quick }

    case 'press':
      if (goal.isPressed) {
        return { goal: 1, ...LIQUID_FEEL.held }
      }

      return { goal: 0, ...LIQUID_FEEL.soft }

    case 'colors':
      if (isApart) {
        return { goal: 1, ...LIQUID_FEEL.back }
      }

      return { goal: 0, ...LIQUID_FEEL.gone }

    case 'tip':
      return { goal: 0, ...LIQUID_FEEL.back }

    case 'words':
      if (isAsking) {
        return showAfter(0.08, pose.secondsInMoment)
      }

      return { goal: 0, ...LIQUID_FEEL.gone }

    case 'label':
      if (isAsking) {
        return { goal: 0, ...LIQUID_FEEL.gone }
      }

      return showAfter(JOINING_SECONDS + 0.05, pose.secondsInMoment)
  }
}

// Both take the same color first, so the neck between them has one color too.
function joinAt(goal: number, edge: Spring, pose: AnswersPose): SpringAim {
  if (pose.secondsInMoment < JOIN_WAIT_SECONDS) {
    return { goal: edge.at, ...LIQUID_FEEL.back }
  }

  return { goal, ...LIQUID_FEEL.back }
}
