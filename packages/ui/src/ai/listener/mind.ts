import type { SceneMoment } from '../use-living-picture'
import type { VoiceOrbState } from '../voice-orb/motion'

// What the being pays attention to, and how its body follows with some delay.

export interface Place {
  x: number
  y: number
}

interface Spring {
  value: number
  speed: number
}

type SpringName =
  // Where it looks, in radians: right and up are above 0. The eyes go first, the
  // head comes after them.
  | 'eyesRight'
  | 'eyesUp'
  | 'headRight'
  | 'headUp'
  | 'headRoll'
  // 1 is the size at rest. Leaning in makes it bigger.
  | 'nearness'
  // Above 0 it is pressed flat, below 0 it stretches up.
  | 'squash'
  | 'upperLid'
  | 'lowerLid'
  | 'squint'
  | 'pupil'
  // How far the thought has come out from behind the head.
  | 'thought'

type Face = Omit<
  Record<SpringName, number>,
  'eyesRight' | 'eyesUp' | 'headRight' | 'headUp'
>

export interface Mind {
  springs: Record<SpringName, Spring>
  state: VoiceOrbState
  seconds: number
  secondsInState: number
  thoughtTrail: Place[]
  // The voice of the last moments, the newest first.
  heardLevels: number[]
  isInSentence: boolean
  quietSeconds: number
  // Null until the first blink.
  blinkStart: number | null
  nextBlink: number
  restingLook: Place
  nextLook: number
  // The last number of the row that decides when it blinks and looks away.
  luck: number
}

export interface MindMoment extends SceneMoment {
  // The pointer or the finger, in body sizes from the middle of the eyes.
  lookAt: Place | null
}

interface SpringPull {
  stiffness: number
  // Below 1 it swings over a little before it rests.
  calm: number
}

const STILL_LEVEL = 0.6
const HEARD_FRAMES = 40
const TRAIL_POINTS = 90
const STEP_SECONDS = 1 / 60
const BLINK_CLOSE_SECONDS = 0.11
const BLINK_OPEN_SECONDS = 0.28
const SENTENCE_END_SECONDS = 0.3
const NOD_PUSH = 3.4
// How much of a look the head does. The eyes do the rest.
const HEAD_SHARE = 0.62
const FARTHEST_RIGHT = 0.7
const FARTHEST_UP = 0.5
const THOUGHT_CENTER: Place = { x: 0.92, y: -1.12 }
const LUCK_SIZE = 2_147_483_647

export function createMind(state: VoiceOrbState): Mind {
  const face = chooseFace({ state, seconds: 0, secondsInState: 1.4 })
  const thoughtTrail = [...Array(TRAIL_POINTS).keys()].map(
    function placeEarlierThought(age) {
      return placeThought(-age * STEP_SECONDS)
    },
  )
  const { x, y } = lookAtThought(state, 0) ?? { x: 0, y: 0 }

  let heardLevels = Array<number>(HEARD_FRAMES).fill(0)

  if (state == 'listening' || state == 'speaking') {
    heardLevels = heardLevels.map(function hearWords(_, age) {
      return STILL_LEVEL * Math.max(0, Math.sin(age * 0.45))
    })
  }

  return {
    springs: {
      eyesRight: rest(x),
      eyesUp: rest(y),
      headRight: rest(x * HEAD_SHARE),
      headUp: rest(y * HEAD_SHARE),
      headRoll: rest(face.headRoll),
      nearness: rest(face.nearness),
      squash: rest(face.squash),
      upperLid: rest(face.upperLid),
      lowerLid: rest(face.lowerLid),
      squint: rest(face.squint),
      pupil: rest(face.pupil),
      thought: rest(face.thought),
    },
    state,
    seconds: 0,
    secondsInState: 0,
    thoughtTrail,
    heardLevels,
    isInSentence: false,
    quietSeconds: 0,
    blinkStart: null,
    nextBlink: 2.3,
    restingLook: { x: 0, y: 0 },
    nextLook: 1.6,
    luck: 20_261,
  }
}

export function moveMind(mind: Mind, moment: MindMoment) {
  if (mind.state != moment.state) {
    changeState(mind, moment.state)
  }

  mind.seconds += moment.step
  mind.secondsInState += moment.step
  mind.heardLevels.pop()
  mind.heardLevels.unshift(moment.level)
  mind.thoughtTrail.pop()
  mind.thoughtTrail.unshift(placeThought(mind.seconds))

  chooseNextLook(mind)
  nodAfterSentence(mind, moment)

  if (mind.seconds > mind.nextBlink) {
    startBlink(mind)
  }

  const look = chooseLook(mind, moment.lookAt)

  // Two half steps keep the quick springs calm when frames are slow.
  moveFace(mind, look, moment.step / 2)
  moveFace(mind, look, moment.step / 2)
}

function changeState(mind: Mind, state: VoiceOrbState) {
  mind.state = state
  mind.secondsInState = 0
  mind.restingLook = { x: 0, y: 0 }
  mind.nextLook = mind.seconds + 1.2
  startBlink(mind)
}

// From 0, open, to 1, closed. Lids close faster than they open.
export function measureBlink(mind: Mind): number {
  if (mind.blinkStart == null) {
    return 0
  }

  const age = mind.seconds - mind.blinkStart

  if (age < BLINK_CLOSE_SECONDS) {
    return easeInOut(age / BLINK_CLOSE_SECONDS)
  }

  const opened = (age - BLINK_CLOSE_SECONDS) / BLINK_OPEN_SECONDS

  return 1 - easeInOut(Math.min(1, opened))
}

function easeInOut(share: number): number {
  return share * share * (3 - 2 * share)
}

// The thought draws a slowly turning flower with three petals.
function placeThought(seconds: number): Place {
  const angle = seconds * 2.6
  const distance = 0.19 + 0.16 * Math.cos(angle * 3 + seconds * 0.5)

  return {
    x: THOUGHT_CENTER.x + distance * Math.cos(angle),
    y: THOUGHT_CENTER.y + distance * Math.sin(angle),
  }
}

function lookAtThought(state: VoiceOrbState, seconds: number): Place | null {
  if (state != 'thinking') {
    return null
  }

  const thought = placeThought(seconds)

  return { x: thought.x * 0.6, y: -thought.y * 0.46 }
}

function chooseLook(mind: Mind, lookAt: Place | null): Place {
  const thoughtLook = lookAtThought(mind.state, mind.seconds)

  if (thoughtLook != null) {
    return thoughtLook
  }

  if (lookAt == null) {
    return mind.restingLook
  }

  // It turns more for near things and never past what a head can do.
  return {
    x: FARTHEST_RIGHT * Math.tanh(lookAt.x * 0.5),
    y: FARTHEST_UP * Math.tanh(-lookAt.y * 0.5),
  }
}

function chooseNextLook(mind: Mind) {
  if (mind.seconds < mind.nextLook) {
    return
  }

  mind.nextLook = mind.seconds + drawLuck(mind, 1.8, 4.2)

  // While somebody talks, the eyes make only the tiny moves of a real look.
  if (mind.state != 'idle') {
    mind.restingLook = {
      x: drawLuck(mind, -0.05, 0.05),
      y: drawLuck(mind, -0.03, 0.04),
    }

    return
  }

  const isLookingAway = Math.abs(mind.restingLook.x) > 0.2

  if (isLookingAway) {
    mind.restingLook = { x: 0, y: 0 }

    return
  }

  mind.restingLook = {
    x: drawLuck(mind, -0.55, 0.55),
    y: drawLuck(mind, -0.2, 0.2),
  }
}

// The same row of numbers in every run, so it can be tested.
function drawLuck(mind: Mind, from: number, to: number): number {
  mind.luck = (mind.luck * 48_271) % LUCK_SIZE

  return from + (mind.luck / LUCK_SIZE) * (to - from)
}

function startBlink(mind: Mind) {
  mind.blinkStart = mind.seconds
  mind.nextBlink = mind.seconds + drawLuck(mind, 2.6, 6.4)
}

// After a sentence it nods once: understood.
function nodAfterSentence(mind: Mind, { level, step }: SceneMoment) {
  if (level > 0.25) {
    mind.isInSentence = true
    mind.quietSeconds = 0
  }

  if (level < 0.08) {
    mind.quietSeconds += step
  }

  if (mind.isInSentence && mind.quietSeconds > SENTENCE_END_SECONDS) {
    mind.isInSentence = false

    if (mind.state == 'listening') {
      mind.springs.headUp.speed -= NOD_PUSH
      startBlink(mind)
    }
  }
}

interface FaceMoment {
  state: VoiceOrbState
  seconds: number
  secondsInState: number
  level?: number
}

function chooseFace(moment: FaceMoment): Face {
  const { state, seconds, secondsInState, level = STILL_LEVEL } = moment
  const breath = Math.sin(seconds * 1.4)

  const restingFace: Face = {
    headRoll: 0.015 * Math.sin(seconds * 0.6),
    nearness: 1,
    squash: 0.012 * breath,
    upperLid: 0.17,
    lowerLid: 0.1,
    squint: 0,
    pupil: 0.4,
    thought: 0,
  }

  switch (state) {
    case 'idle': {
      const isDozing = seconds % 13 > 8.4 && seconds % 13 < 11

      if (isDozing) {
        return { ...restingFace, upperLid: 0.44, squash: 0.03 }
      }

      return restingFace
    }

    case 'listening':
      return {
        ...restingFace,
        headRoll: 0.1 + 0.02 * Math.sin(seconds * 0.8),
        nearness: 1.12 + 0.03 * level,
        squash: -0.02 - 0.03 * level,
        upperLid: 0,
        lowerLid: 0,
        pupil: 0.3 + 0.7 * level,
      }

    case 'thinking': {
      // One eye closes a little more, as if to see the thought sharper.
      const isSquinting = secondsInState % 4.4 > 1.2 && secondsInState % 4.4 < 3
      let squint = 0

      if (isSquinting) {
        squint = 1
      }

      return {
        ...restingFace,
        headRoll: -0.06,
        nearness: 0.98,
        squash: -0.03 + 0.012 * breath,
        upperLid: 0.14,
        lowerLid: 0.2,
        squint,
        pupil: 0.25,
        thought: 1,
      }
    }

    case 'speaking':
      return {
        ...restingFace,
        headRoll: 0.035 * Math.sin(seconds * 1.6),
        nearness: 1.03,
        squash: 0.06 - 0.22 * level,
        upperLid: 0.1,
        lowerLid: 0.48,
        pupil: 0.5,
      }
  }
}

function moveFace(mind: Mind, look: Place, step: number) {
  const { springs, state, seconds, secondsInState } = mind
  const level = mind.heardLevels[0] ?? 0
  const face = chooseFace({ state, seconds, secondsInState, level })
  const slow = { stiffness: 6, calm: 0.85 }
  const quick = { stiffness: 11, calm: 0.95 }
  const jump = { stiffness: 26, calm: 1 }

  function pull(name: SpringName, goal: number, spring: SpringPull) {
    pullSpring(springs[name], { ...spring, goal, step })
  }

  pull('eyesRight', look.x, jump)
  pull('eyesUp', look.y, jump)
  pull('headRight', look.x * HEAD_SHARE, slow)
  pull('headUp', look.y * HEAD_SHARE, slow)
  pull('headRoll', face.headRoll, slow)
  pull('nearness', face.nearness, slow)
  pull('squash', face.squash, { stiffness: 15, calm: 0.5 })
  pull('upperLid', face.upperLid, quick)
  pull('lowerLid', face.lowerLid, quick)
  pull('squint', face.squint, quick)
  pull('pupil', face.pupil, quick)
  pull('thought', face.thought, { stiffness: 5.5, calm: 0.95 })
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

function rest(value: number): Spring {
  return { value, speed: 0 }
}
