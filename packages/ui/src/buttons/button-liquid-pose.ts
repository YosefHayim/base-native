import {
  findNeck,
  keepShare,
  LIQUID_FEEL,
  type LiquidNeck,
} from '../motion/liquid-body'
import { moveSpring, type Spring } from '../motion/moving-marker-shape'

// How a button moves from one state to the next. Every state is only a list of
// goals, so any state can follow any other. All places are measured in points
// from the side where reading starts, so right to left needs no numbers here.

export type ButtonMoment =
  'rest' | 'working' | 'done' | 'failed' | 'asking' | 'disabled'

export interface ButtonBox {
  width: number
  height: number
  corner: number
}

// Two choices need more room than one. They grow over the end of the button,
// or over its start where the screen ends.
export interface ButtonSplit {
  start: number
  // The end of the first choice and the start of the second one.
  firstEnd: number
  secondStart: number
  end: number
}

export type ButtonNudgeKind = 'refusal' | 'drop-out' | 'drop-in'

// One short push from outside. A higher number is a new push.
export interface ButtonNudge {
  number: number
  kind: ButtonNudgeKind
}

export interface ButtonGoal {
  moment: ButtonMoment
  isPressed: boolean
  box: ButtonBox
  split: ButtonSplit
  nudge: ButtonNudge
  // An icon alone stays as tall as its neighbors when it is disabled.
  canLieFlat: boolean
}

// `start` and `end` are how far the body has drawn in from its two sides. The
// ends are at 0 as round as at rest and at 1 a half circle, so an app that
// changes its corners moves nothing.
const SPRING_NAMES = [
  'start',
  'end',
  'roundness',
  'firstEnd',
  'secondStart',
  'innerRoundness',
  'flat',
  'startNod',
  'endNod',
  'swell',
  'press',
  'fill',
  'danger',
  'choices',
  'tip',
  'ring',
  'line',
  'label',
  'doneWords',
  'failedWords',
  'choiceWords',
] as const

type SpringName = (typeof SPRING_NAMES)[number]

type ButtonSprings = Record<SpringName, Spring>

export interface ButtonPose {
  springs: ButtonSprings
  moment: ButtonMoment
  secondsInMoment: number
  // While it joins again the next state waits.
  joiningSeconds: number
  isSplit: boolean
  // The neck between the two choices still holds.
  hasNeck: boolean
  nudgeNumber: number
}

interface ButtonFrame {
  pose: ButtonPose
  goal: ButtonGoal
  seconds: number
}

interface SpringAim {
  goal: number
  stiffness: number
  damping: number
}

// The mock was drawn at this height. Smaller buttons move by smaller steps.
const DRAWN_HEIGHT = 44
const FLAT_BY = 6
const CHOICE_GAP = 10
const NECK_LENGTH = 6.6
const JOINING_SECONDS = 0.14
const JOIN_WAIT_SECONDS = 0.056
const LONGEST_WAIT_SECONDS = 0.16
const SAY_NO_SECONDS = 0.04
const LONGEST_FRAME_SECONDS = 1 / 20

const NOD_FEEL = {
  start: { stiffness: 620, damping: 0.42 },
  end: { stiffness: 950, damping: 0.34 },
}

export function readSize(box: ButtonBox): number {
  return box.height / DRAWN_HEIGHT
}

// How much lower a disabled button is.
export function readFlatDepth(height: number): number {
  return (FLAT_BY * height) / DRAWN_HEIGHT
}

export function readCorner(box: ButtonBox, roundness: number): number {
  const halfCircle = box.height / 2
  const corner = box.corner + (halfCircle - box.corner) * roundness

  return Math.min(Math.max(corner, 0), halfCircle)
}

export function createRestingPose(goal: ButtonGoal): ButtonPose {
  const isAsking = goal.moment == 'asking'
  const pose: ButtonPose = {
    springs: createSprings(),
    moment: goal.moment,
    secondsInMoment: 60,
    joiningSeconds: 0,
    isSplit: isAsking,
    hasNeck: false,
    nudgeNumber: goal.nudge.number,
  }
  const springs = createSprings()

  for (const name of SPRING_NAMES) {
    springs[name] = { at: aimSpring(name, pose, goal).goal, speed: 0 }
  }

  return { ...pose, springs }
}

function createSprings(): ButtonSprings {
  return {
    start: standAt(0),
    end: standAt(0),
    roundness: standAt(0),
    firstEnd: standAt(0),
    secondStart: standAt(0),
    innerRoundness: standAt(0),
    flat: standAt(0),
    startNod: standAt(0),
    endNod: standAt(0),
    swell: standAt(0),
    press: standAt(0),
    fill: standAt(0),
    danger: standAt(0),
    choices: standAt(0),
    tip: standAt(0),
    ring: standAt(0),
    line: standAt(0),
    label: standAt(0),
    doneWords: standAt(0),
    failedWords: standAt(0),
    choiceWords: standAt(0),
  }
}

interface ChoiceWidths {
  box: ButtonBox
  first: number
  second: number
  // How far the button may grow before the screen ends.
  roomAtEnd: number
}

// A wide button gives each choice its share. A narrow one grows, over its end
// where there is room, and over its start for the rest.
export function splitButton({
  box,
  first,
  second,
  roomAtEnd,
}: ChoiceWidths): ButtonSplit {
  const gap = CHOICE_GAP * readSize(box)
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

export function moveButton({ pose, goal, seconds }: ButtonFrame): ButtonPose {
  const frameSeconds = Math.min(seconds, LONGEST_FRAME_SECONDS)
  const started = startMoment(pose, goal)
  const nudged = nudgeButton(started, goal)
  const secondsBefore = nudged.secondsInMoment
  const secondsNow = secondsBefore + frameSeconds
  const current = { ...nudged, secondsInMoment: secondsNow }
  const springs = { ...nudged.springs }

  const sayNoAt = nudged.joiningSeconds + SAY_NO_SECONDS
  const saysNo = secondsBefore < sayNoAt && secondsNow >= sayNoAt

  if (goal.moment == 'failed' && saysNo) {
    const size = readSize(goal.box)

    springs.startNod = kick(springs.startNod, -250 * size)
    springs.endNod = kick(springs.endNod, -330 * size)
  }

  for (const name of SPRING_NAMES) {
    springs[name] = moveSpring({
      spring: springs[name],
      ...aimSpring(name, current, goal),
      seconds: frameSeconds,
    })
  }

  return tearOrJoin({ ...current, springs }, goal)
}

export function isButtonStill(pose: ButtonPose, goal: ButtonGoal): boolean {
  if (pose.moment != goal.moment || pose.nudgeNumber != goal.nudge.number) {
    return false
  }

  if (pose.secondsInMoment < pose.joiningSeconds + LONGEST_WAIT_SECONDS) {
    return false
  }

  if (pose.isSplit != (goal.moment == 'asking')) {
    return false
  }

  return SPRING_NAMES.every(function isThere(name) {
    const spring = pose.springs[name]
    const wayLeft = Math.abs(spring.at - aimSpring(name, pose, goal).goal)

    return wayLeft < 0.01 && Math.abs(spring.speed) < 0.5
  })
}

// A moment that begins sets back what it draws from the beginning.
function startMoment(pose: ButtonPose, goal: ButtonGoal): ButtonPose {
  if (pose.moment == goal.moment) {
    return pose
  }

  const springs = { ...pose.springs }
  const isLeavingDisabled = pose.moment == 'disabled'

  if (goal.moment == 'done') {
    springs.line = standAt(0)
  }

  // The label takes its new color while nobody sees it.
  if (goal.moment == 'disabled' || isLeavingDisabled) {
    springs.label = standAt(0)
  }

  if (isLeavingDisabled) {
    springs.flat = kick(springs.flat, -90 * readSize(goal.box))
  }

  if (goal.moment == 'asking' && pose.isSplit == false) {
    const { firstEnd } = goal.split
    const firstNeck = 4 * readSize(goal.box)

    springs.firstEnd = standAt(firstEnd + firstNeck)
    springs.secondStart = standAt(firstEnd + firstNeck)
    springs.innerRoundness = standAt(1)
    springs.tip = standAt(0)
  }

  let joiningSeconds = 0

  if (pose.isSplit && goal.moment != 'asking') {
    joiningSeconds = JOINING_SECONDS
  }

  return {
    ...pose,
    springs,
    moment: goal.moment,
    secondsInMoment: 0,
    joiningSeconds,
    isSplit: pose.isSplit || goal.moment == 'asking',
    hasNeck: true,
  }
}

function nudgeButton(pose: ButtonPose, goal: ButtonGoal): ButtonPose {
  if (pose.nudgeNumber == goal.nudge.number) {
    return pose
  }

  const size = readSize(goal.box)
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

// The choices get their own colors only once they are two, and they are one
// again when nothing is left between them.
function tearOrJoin(pose: ButtonPose, goal: ButtonGoal): ButtonPose {
  if (pose.isSplit == false) {
    return pose
  }

  const gap = readGap(pose)

  if (goal.moment != 'asking') {
    return { ...pose, isSplit: gap > 0.2 }
  }

  if (pose.hasNeck == false || findSplitNeck(pose, goal.box) != null) {
    return pose
  }

  const springs = { ...pose.springs, tip: standAt(gap / 2) }

  return { ...pose, springs, hasNeck: false }
}

function readGap({ springs }: ButtonPose): number {
  return springs.secondStart.at - springs.firstEnd.at
}

export function findSplitNeck(
  pose: ButtonPose,
  box: ButtonBox,
): LiquidNeck | null {
  const size = readSize(box)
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

// The two halves of a joining button only run together at first. What comes
// after it, such as drawing together to work, begins when they are one.
function aimSpring(
  name: SpringName,
  pose: ButtonPose,
  goal: ButtonGoal,
): SpringAim {
  const { moment, box, split } = goal
  const seconds = pose.secondsInMoment - pose.joiningSeconds
  const hasBegun = seconds >= 0
  const isAsking = moment == 'asking'
  const isApart = isAsking && pose.hasNeck == false
  const isWorking = moment == 'working' && hasBegun
  const size = readSize(box)

  switch (name) {
    case 'start':
    case 'end':
      if (isWorking) {
        const drawnIn = Math.max((box.width - box.height) / 2, 0)

        return { goal: drawnIn, ...LIQUID_FEEL.leading }
      }

      if (isAsking || hasBegun == false) {
        return { goal: readSplitInset(name, goal), ...LIQUID_FEEL.leading }
      }

      return { goal: 0, ...LIQUID_FEEL.leading }

    case 'roundness':
      if (isWorking) {
        return { goal: 1, ...LIQUID_FEEL.following }
      }

      return { goal: 0, ...LIQUID_FEEL.following }

    case 'firstEnd':
      if (pose.isSplit && isAsking == false) {
        return joinAt(split.firstEnd + 6 * size, {
          edge: pose.springs.firstEnd,
          secondsInMoment: pose.secondsInMoment,
        })
      }

      return { goal: split.firstEnd, ...LIQUID_FEEL.following }

    case 'secondStart':
      if (pose.isSplit && isAsking == false) {
        return joinAt(split.firstEnd + 3 * size, {
          edge: pose.springs.secondStart,
          secondsInMoment: pose.secondsInMoment,
        })
      }

      return { goal: split.secondStart, ...LIQUID_FEEL.following }

    case 'innerRoundness':
      if (isApart) {
        return { goal: 0, ...LIQUID_FEEL.following }
      }

      return { goal: 1, ...LIQUID_FEEL.quick }

    case 'flat':
      if (moment == 'disabled' && hasBegun && goal.canLieFlat) {
        return { goal: readFlatDepth(box.height), ...LIQUID_FEEL.following }
      }

      return { goal: 0, ...LIQUID_FEEL.soft }

    case 'startNod':
      return { goal: 0, ...NOD_FEEL.start }

    case 'endNod':
      return { goal: 0, ...NOD_FEEL.end }

    case 'swell':
      return { goal: 0, ...LIQUID_FEEL.sway }

    case 'press':
      if (goal.isPressed) {
        return { goal: 1, ...LIQUID_FEEL.held }
      }

      return { goal: 0, ...LIQUID_FEEL.soft }

    case 'fill':
      if (moment == 'disabled' && hasBegun) {
        return { goal: 0, ...LIQUID_FEEL.following }
      }

      return { goal: 1, ...LIQUID_FEEL.following }

    case 'danger':
      if (moment == 'failed' && hasBegun) {
        return { goal: 1, ...LIQUID_FEEL.held }
      }

      return { goal: 0, ...LIQUID_FEEL.back }

    case 'choices':
      if (isApart) {
        return { goal: 1, ...LIQUID_FEEL.back }
      }

      return { goal: 0, ...LIQUID_FEEL.gone }

    case 'tip':
      return { goal: 0, ...LIQUID_FEEL.back }

    case 'ring':
      if (isWorking && seconds >= 0.11) {
        return { goal: 1, ...LIQUID_FEEL.back }
      }

      return { goal: 0, ...LIQUID_FEEL.quick }

    case 'line':
      if (moment == 'done' && seconds >= 0.09) {
        return { goal: 1, stiffness: 900, damping: 1 }
      }

      return { goal: 0, ...LIQUID_FEEL.gone }

    case 'label':
      if (moment == 'disabled') {
        return showAfter(0.13, seconds)
      }

      return showWhile(moment == 'rest', { after: 0.05, seconds })

    case 'doneWords':
      return showWhile(moment == 'done', { after: 0.05, seconds })

    case 'failedWords':
      return showWhile(moment == 'failed', { after: 0.06, seconds })

    case 'choiceWords':
      return showWhile(isAsking, { after: 0.08, seconds })
  }
}

function readSplitInset(side: 'start' | 'end', { split, box }: ButtonGoal) {
  if (side == 'start') {
    return split.start
  }

  return box.width - split.end
}

// Both take the same color first, so the neck between them has one color too.
function joinAt(
  goal: number,
  { edge, secondsInMoment }: JoiningEdge,
): SpringAim {
  if (secondsInMoment < JOIN_WAIT_SECONDS) {
    return { goal: edge.at, ...LIQUID_FEEL.back }
  }

  return { goal, ...LIQUID_FEEL.back }
}

interface JoiningEdge {
  edge: Spring
  secondsInMoment: number
}

interface WordsTurn {
  after: number
  seconds: number
}

// The old words are gone before the new ones come, so they never overlap.
function showWhile(isTheirTurn: boolean, { after, seconds }: WordsTurn) {
  if (isTheirTurn) {
    return showAfter(after, seconds)
  }

  return { goal: 0, ...LIQUID_FEEL.gone }
}

function showAfter(after: number, seconds: number): SpringAim {
  if (seconds < after) {
    return { goal: 0, ...LIQUID_FEEL.gone }
  }

  return { goal: 1, ...LIQUID_FEEL.back }
}

function kick(spring: Spring, speed: number): Spring {
  return { at: spring.at, speed: spring.speed + speed }
}

function standAt(at: number): Spring {
  return { at, speed: 0 }
}
