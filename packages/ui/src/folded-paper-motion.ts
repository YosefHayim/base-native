import { findPlaceInForm } from './folded-paper-forms'
import { createSheet, type Sheet } from './folded-paper-sheet'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

interface Spring {
  value: number
  speed: number
}

type SpringName =
  | 'cup'
  | 'hood'
  | 'gather'
  | 'slim'
  | 'bird'
  | 'wing'
  | 'wingEnd'
  | 'liftedCorner'
  // How the sheet lies in the room: around itself, forward, and on the table.
  | 'turn'
  | 'tilt'
  | 'facing'
  | 'height'
  | 'aside'
  | 'zoom'

export type PaperPose = Record<SpringName, number>

export interface Paper {
  sheet: Sheet
  springs: Record<SpringName, Spring>
  state: VoiceOrbState
  secondsInState: number
  // The height in the room that the eye looks at.
  sight: number
  // The voice of the last moments, the newest first.
  heardLevels: number[]
}

interface SpringPull {
  stiffness: number
  // Below 1 it swings over a little before it rests.
  calm: number
}

interface ThinkingStep {
  gather: number
  slim: number
  turn: number
  seconds: number
}

// One thought after the other: a star, the slim base of a crane, a look inside,
// then the other way round.
const THINKING_STEPS: ThinkingStep[] = [
  { gather: 0.7, slim: 0, turn: 0.55, seconds: 1.2 },
  { gather: 0.8, slim: 1, turn: 1.3, seconds: 1.7 },
  { gather: 0.6, slim: 0, turn: 2, seconds: 1.1 },
  { gather: -0.72, slim: 0, turn: 2.7, seconds: 1.5 },
  { gather: -0.36, slim: 0, turn: 3.5, seconds: 1 },
]

const SLIM_THOUGHT_SECONDS = 2.4
const STILL_LEVEL = 0.6
const STILL_REPAIRS = 60
const HEARD_FRAMES = 30
const PAPER_PULL = 900
const PAPER_BRAKE = 46
const PAPER_REPAIRS = 5
const SIGHT_SPEED = 14

const FLAT_POSE: PaperPose = {
  cup: 0,
  hood: 0,
  gather: 0,
  slim: 0,
  bird: 0,
  wing: 1.8,
  wingEnd: 1.8,
  liftedCorner: 0,
  turn: 0.42,
  tilt: 0,
  facing: 0,
  height: 0,
  aside: 0,
  zoom: 0.335,
}

export function createPaper(state: VoiceOrbState): Paper {
  let secondsInState = 0

  if (state == 'thinking') {
    secondsInState = SLIM_THOUGHT_SECONDS
  }

  const pose = choosePose({ state, secondsInState, level: STILL_LEVEL })

  const paper: Paper = {
    sheet: createSheet(),
    springs: {
      cup: rest(pose.cup),
      hood: rest(pose.hood),
      gather: rest(pose.gather),
      slim: rest(pose.slim),
      bird: rest(pose.bird),
      wing: rest(pose.wing),
      wingEnd: rest(pose.wingEnd),
      liftedCorner: rest(pose.liftedCorner),
      turn: rest(pose.turn),
      tilt: rest(pose.tilt),
      facing: rest(pose.facing),
      height: rest(pose.height),
      aside: rest(pose.aside),
      zoom: rest(pose.zoom),
    },
    state,
    secondsInState,
    sight: 0,
    heardLevels: Array<number>(HEARD_FRAMES).fill(0),
  }

  for (const corner of paper.sheet.corners) {
    Object.assign(corner, findPlaceInForm(corner, pose))
  }

  undoStretch(paper.sheet, STILL_REPAIRS)

  paper.sight = findMiddleHeight(paper)

  return paper
}

export function movePaper(paper: Paper, moment: SceneMoment) {
  if (paper.state != moment.state) {
    paper.state = moment.state
    paper.secondsInState = 0
  }

  paper.secondsInState += moment.step
  paper.heardLevels.pop()
  paper.heardLevels.unshift(moment.level)

  // Two half steps keep the quick springs calm when frames are slow.
  moveFolds(paper, moment.level, moment.step / 2)
  moveFolds(paper, moment.level, moment.step / 2)

  moveCorners(paper, moment.step)

  const sightShare = Math.min(1, moment.step * SIGHT_SPEED)

  paper.sight += (findMiddleHeight(paper) - paper.sight) * sightShare
}

export function readPose({ springs }: Paper): PaperPose {
  return {
    cup: springs.cup.value,
    hood: springs.hood.value,
    gather: springs.gather.value,
    slim: springs.slim.value,
    bird: springs.bird.value,
    wing: springs.wing.value,
    wingEnd: springs.wingEnd.value,
    liftedCorner: springs.liftedCorner.value,
    turn: springs.turn.value,
    tilt: springs.tilt.value,
    facing: springs.facing.value,
    height: springs.height.value,
    aside: springs.aside.value,
    zoom: springs.zoom.value,
  }
}

interface PaperMoment {
  state: VoiceOrbState
  secondsInState: number
  level: number
}

function choosePose({ state, secondsInState, level }: PaperMoment): PaperPose {
  switch (state) {
    case 'idle': {
      const breath =
        Math.sin(secondsInState * 1.1) + 0.4 * Math.sin(secondsInState * 2.7)

      return { ...FLAT_POSE, liftedCorner: 0.95 + 0.2 * breath }
    }

    // It stands up like a hand behind an ear, seen from the side so that both
    // the outside and the open inside show. A louder voice opens it wider and
    // pulls it closer.
    case 'listening':
      return {
        ...FLAT_POSE,
        cup: 0.78 - 0.18 * level,
        hood: 2.25 - 0.75 * level,
        turn: 0,
        tilt: 1.5 + 0.34 * level + 0.03 * Math.sin(secondsInState * 1.3),
        facing: 0.95,
        aside: -0.38,
        zoom: 0.31,
      }

    case 'thinking': {
      const thought = findThinkingStep(secondsInState)

      return {
        ...FLAT_POSE,
        gather: thought.gather,
        slim: thought.slim,
        turn: thought.turn,
        height: 0.12,
        zoom: 0.29 + 0.14 * Math.abs(thought.gather),
      }
    }

    case 'speaking':
      return {
        ...FLAT_POSE,
        gather: 0.8,
        slim: 1,
        bird: 1,
        wing: 1.6 + 1.05 * level,
        wingEnd: 1.6 + 1.05 * level,
        turn: 1.08,
        height: 0.35 + 0.12 * Math.sin(secondsInState * 1.7) - 0.1 * level,
        zoom: 0.46,
      }
  }
}

function findThinkingStep(seconds: number): ThinkingStep {
  const roundSeconds = THINKING_STEPS.reduce(function addSeconds(sum, step) {
    return sum + step.seconds
  }, 0)
  const finishedRounds = Math.floor(seconds / roundSeconds)
  let secondsLeft = seconds - finishedRounds * roundSeconds

  const currentStep = THINKING_STEPS.find(function isNow(step) {
    secondsLeft -= step.seconds

    return secondsLeft < 0
  })

  const step = currentStep ?? { gather: 0, slim: 0, turn: 0, seconds: 0 }

  return { ...step, turn: step.turn + finishedRounds * Math.PI }
}

// Every fold waits for the one before it, forwards and backwards.
function moveFolds(paper: Paper, level: number, step: number) {
  const { springs, state, secondsInState } = paper
  const goals = choosePose({ state, secondsInState, level })
  let folding = { stiffness: 11, calm: 0.9 }
  const lying = { stiffness: 6, calm: 0.9 }

  if (state == 'thinking') {
    folding = { stiffness: 7, calm: 0.9 }
  }

  if (springs.bird.value > 0.15) {
    goals.slim = 1
  }

  if (springs.slim.value > 0.15 || goals.slim > 0) {
    goals.gather = 0.8
  }

  if (springs.gather.value < 0.62) {
    goals.slim = 0
  }

  if (springs.slim.value < 0.85) {
    goals.bird = 0
  }

  // A closed form can't bend like a hand, so it opens first.
  if (springs.slim.value > 0.15) {
    goals.cup = 0
    goals.hood = 0
    goals.tilt = 0
  }

  // Half a turn further it is the same form, so it takes the short way.
  if (
    springs.turn.value - goals.turn > Math.PI / 2 &&
    springs.bird.value < 0.1
  ) {
    springs.turn.value -= Math.PI
  }

  function pull(name: SpringName, goal: number, spring: SpringPull) {
    pullSpring(springs[name], { ...spring, goal, step })
  }

  pull('gather', goals.gather, folding)
  pull('slim', goals.slim, folding)
  pull('bird', goals.bird, folding)
  pull('cup', goals.cup, { stiffness: 9, calm: 0.7 })
  pull('hood', goals.hood, { stiffness: 9, calm: 0.6 })
  pull('liftedCorner', goals.liftedCorner, lying)
  pull('wing', goals.wing, { stiffness: 16, calm: 0.7 })
  pull('wingEnd', springs.wing.value, { stiffness: 13, calm: 0.5 })
  pull('turn', goals.turn, { stiffness: 4.5, calm: 0.9 })
  pull('tilt', goals.tilt, lying)
  pull('facing', goals.facing, lying)
  pull('height', goals.height, lying)
  pull('aside', goals.aside, lying)
  pull('zoom', goals.zoom, lying)
}

function pullSpring(
  spring: Spring,
  { goal, stiffness, calm, step }: SpringPull & { goal: number; step: number },
) {
  const pull = (goal - spring.value) * stiffness * stiffness
  const brake = spring.speed * 2 * stiffness * calm

  spring.speed += (pull - brake) * step
  spring.value += spring.speed * step
}

function moveCorners(paper: Paper, step: number) {
  const pose = readPose(paper)
  const { corners } = paper.sheet

  for (const corner of corners) {
    const goal = findPlaceInForm(corner, pose)
    const brake = 1 / (1 + PAPER_BRAKE * step)

    corner.speedX =
      (corner.speedX + (goal.x - corner.x) * PAPER_PULL * step) * brake
    corner.speedY =
      (corner.speedY + (goal.y - corner.y) * PAPER_PULL * step) * brake
    corner.speedZ =
      (corner.speedZ + (goal.z - corner.z) * PAPER_PULL * step) * brake

    corner.x += corner.speedX * step
    corner.y += corner.speedY * step
    corner.z += corner.speedZ * step
  }

  undoStretch(paper.sheet, PAPER_REPAIRS)
}

// Pulls every stretched crease back. That moves its neighbors a little, so it
// goes over the whole sheet a few times.
function undoStretch({ lengths }: Sheet, rounds: number) {
  const creasesInAllRounds = Array<typeof lengths>(rounds).fill(lengths).flat()

  for (const { from, to, length } of creasesInAllRounds) {
    const x = to.x - from.x
    const y = to.y - from.y
    const z = to.z - from.z
    const currentLength = Math.sqrt(x * x + y * y + z * z) + 0.0001
    const share = ((currentLength - length) / currentLength) * 0.45

    from.x += x * share
    from.y += y * share
    from.z += z * share
    to.x -= x * share
    to.y -= y * share
    to.z -= z * share
  }
}

function rest(value: number): Spring {
  return { value, speed: 0 }
}

// Above the table, once the sheet stands on it.
function findMiddleHeight(paper: Paper): number {
  const heights = paper.sheet.corners.map(function readHeight(corner) {
    return turnInRoom(corner, paper.springs).y
  })

  const lowest = Math.min(...heights)
  const highest = Math.max(...heights)

  return paper.springs.height.value + (highest - lowest) / 2
}

interface RoomTurn {
  turn: Spring
  tilt: Spring
  facing: Spring
}

// Turns a corner around itself, tilts it, and turns it in the room.
export function turnInRoom(
  corner: { x: number; y: number; z: number },
  { turn, tilt, facing }: RoomTurn,
) {
  const turnCos = Math.cos(turn.value)
  const turnSin = Math.sin(turn.value)
  const tiltCos = Math.cos(tilt.value)
  const tiltSin = Math.sin(tilt.value)
  const facingCos = Math.cos(facing.value)
  const facingSin = Math.sin(facing.value)
  const turnedX = corner.x * turnCos + corner.z * turnSin
  const turnedZ = corner.z * turnCos - corner.x * turnSin
  const tiltedZ = corner.y * tiltSin + turnedZ * tiltCos

  return {
    x: turnedX * facingCos + tiltedZ * facingSin,
    y: corner.y * tiltCos - turnedZ * tiltSin,
    z: tiltedZ * facingCos - turnedX * facingSin,
  }
}
