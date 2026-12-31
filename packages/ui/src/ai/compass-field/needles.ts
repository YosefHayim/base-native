import type { SceneMoment } from '../use-living-picture'
import type { VoiceOrbState } from '../voice-orb/motion'

// Places go from -1 to 1 inside a round field, left to right and top to bottom.
interface FieldPlace {
  right: number
  down: number
}

interface Needle extends FieldPlace {
  fromMiddle: number
  // How far the voice travels to get here from below.
  fromVoice: number
  // In radians: 0 points right, a quarter turn less points up.
  turn: number
  turnSpeed: number
  weight: number
  // How strongly it is held, from 0 to 1. Strong needles are wider.
  strength: number
  // How much of the needle is lit, from 0 to 1.
  glow: number
}

export interface NeedleField {
  needles: Needle[]
  state: VoiceOrbState
  stateBefore: VoiceOrbState
  secondsInState: number
  // The voice of the last seconds, the newest first.
  pastLevels: number[]
  secondsUnheard: number
  // 1 while the voice shows: the resting needles step back.
  softness: number
  restingTurn: number
}

// Where a needle wants to be.
interface NeedleAim {
  turn: number
  strength: number
  glow: number
}

interface Magnet extends FieldPlace {
  charge: number
}

export const NEEDLE_SPACING = 0.13
const FIELD_REACH = 0.94
const ROW_HEIGHT = NEEDLE_SPACING * Math.sin(Math.PI / 3)

const NORTH = -Math.PI / 2
// The voice comes from a place under the drawing.
const VOICE: FieldPlace = { right: 0, down: 1.42 }
const VOICE_TO_FIELD = 0.48

// A needle swings a little past its aim before it settles.
const PULL = 95
const FRICTION = 7.5

const VOICE_SPEED = 2.6
const RING_SPEED = 1.15
const REMEMBERED_LEVELS = 60
const LEVELS_PER_SECOND = 60

// Between two words the field still breathes, so it never looks switched off.
const QUIET_WAVE = 0.3

// A new state spreads over the field like a wave.
const SECONDS_TO_SPREAD = 0.5

// A complete still picture, without playing how the needles got there.
export function createNeedleField(
  state: VoiceOrbState,
  pointsTo = 0,
): NeedleField {
  const field: NeedleField = {
    needles: createNeedles(),
    restingTurn: readRestingTurn(pointsTo),
    state,
    stateBefore: state,
    secondsInState: 0,
    pastLevels: Array<number>(REMEMBERED_LEVELS).fill(0),
    secondsUnheard: 0,
    softness: pickSoftness(state),
  }

  // One word is on its way through the field.
  if (state == 'listening' || state == 'speaking') {
    field.pastLevels = field.pastLevels.map(function speakWord(_, stepsAgo) {
      return Math.max(0, Math.cos((stepsAgo - 22) * 0.12)) * 0.75
    })
  }

  const magnets = placeMagnets(0)

  for (const needle of field.needles) {
    Object.assign(needle, aimNeedle(field, needle, { magnets, seconds: 0 }))
  }

  return field
}

// A compass counts its degrees from the top, a needle from the right.
export function readRestingTurn(pointsTo: number): number {
  return NORTH + (pointsTo * Math.PI) / 180
}

// An even field: every second row is moved by half a step.
function createNeedles(): Needle[] {
  const needles: Needle[] = []
  const rowReach = Math.ceil(1 / ROW_HEIGHT)
  const columnReach = Math.ceil(1 / NEEDLE_SPACING)

  for (const rowIndex of Array(rowReach * 2 + 1).keys()) {
    const row = rowIndex - rowReach
    const shift = Math.abs(row % 2) / 2

    for (const columnIndex of Array(columnReach * 2 + 1).keys()) {
      const right = (columnIndex - columnReach + shift) * NEEDLE_SPACING
      const down = row * ROW_HEIGHT
      const fromMiddle = Math.hypot(right, down)

      if (fromMiddle <= FIELD_REACH) {
        needles.push({
          right,
          down,
          fromMiddle,
          fromVoice: Math.hypot(VOICE.right - right, VOICE.down - down),
          turn: NORTH,
          turnSpeed: 0,
          // No two needles are equally heavy, so they never move as one.
          weight: 1 + Math.sin(right * 91.7 + down * 47.3) * 0.22,
          strength: 0,
          glow: 0,
        })
      }
    }
  }

  return needles
}

export function moveNeedles(field: NeedleField, moment: SceneMoment) {
  const { state, seconds, step } = moment

  hearVoice(field, moment)
  field.secondsInState += step

  if (state != field.state) {
    field.stateBefore = field.state
    field.state = state
    field.secondsInState = 0
  }

  field.softness = easeTowards(field.softness, pickSoftness(state), step * 5)

  const magnets = placeMagnets(seconds)
  const easeShare = Math.min(1, step * 9)

  for (const needle of field.needles) {
    const aim = aimNeedle(field, needle, { magnets, seconds })

    // The shorter way round, slowed by the weight of the needle.
    const away = aim.turn - needle.turn
    const shortestWay = Math.atan2(Math.sin(away), Math.cos(away))
    const push = (shortestWay * PULL) / needle.weight

    needle.turnSpeed += (push - needle.turnSpeed * FRICTION) * step
    needle.turn += needle.turnSpeed * step
    needle.strength = easeTowards(needle.strength, aim.strength, easeShare)
    needle.glow = easeTowards(needle.glow, aim.glow, easeShare)
  }
}

function hearVoice(field: NeedleField, { level, step }: SceneMoment) {
  field.secondsUnheard += step

  while (field.secondsUnheard >= 1 / LEVELS_PER_SECOND) {
    field.secondsUnheard -= 1 / LEVELS_PER_SECOND
    field.pastLevels.unshift(level)
    field.pastLevels.pop()
  }
}

// The voice as it was when it left for a place this many seconds away.
function hearPast(field: NeedleField, secondsAgo: number): number {
  return field.pastLevels[Math.floor(secondsAgo * LEVELS_PER_SECOND)] ?? 0
}

function pickSoftness(state: VoiceOrbState): number {
  if (state == 'listening' || state == 'speaking') {
    return 1
  }

  return 0
}

function easeTowards(current: number, wanted: number, share: number): number {
  return current + (wanted - current) * share
}

interface FieldWeather {
  magnets: readonly Magnet[]
  seconds: number
}

function aimNeedle(
  field: NeedleField,
  needle: Needle,
  { magnets, seconds }: FieldWeather,
): NeedleAim {
  switch (pickShownState(field, needle)) {
    case 'idle':
      return aimAtRest(field, needle, seconds)

    case 'listening':
      return aimAtVoice(field, needle, seconds)

    case 'thinking':
      return aimAlongMagnets(needle, magnets)

    case 'speaking':
      return aimOutward(field, needle, seconds)
  }
}

// The voice arrives from below, and a thought or an answer from the middle.
function pickShownState(field: NeedleField, needle: Needle): VoiceOrbState {
  let distance = needle.fromMiddle

  if (field.state == 'listening') {
    distance = (needle.fromVoice - VOICE_TO_FIELD) / 2
  }

  if (field.state == 'idle') {
    distance = (needle.down + 1) / 2
  }

  if (field.secondsInState < distance * SECONDS_TO_SPREAD) {
    return field.stateBefore
  }

  return field.state
}

// All rest the same way, and now and then a breath of wind passes.
function aimAtRest(
  field: NeedleField,
  needle: Needle,
  seconds: number,
): NeedleAim {
  const windPlace = needle.right * 1.6 + needle.down * 0.7 - seconds * 0.75
  const gust = (0.5 + 0.5 * Math.sin(windPlace)) ** 5
  const flutter = Math.sin(needle.down * 5 + needle.right * 3 - seconds * 1.7)

  return {
    turn: field.restingTurn + gust * (0.42 + flutter * 0.12),
    strength: 0.3 + gust * 0.12,
    glow: 0,
  }
}

function aimAtVoice(
  field: NeedleField,
  needle: Needle,
  seconds: number,
): NeedleAim {
  const straight = Math.atan2(
    VOICE.down - needle.down,
    VOICE.right - needle.right,
  )
  const heard = hearPast(
    field,
    (needle.fromVoice - VOICE_TO_FIELD) / VOICE_SPEED,
  )
  const nearness = Math.min(1, 0.75 / needle.fromVoice)
  const tremble = Math.sin(needle.fromVoice * 9 - seconds * 14)
  const quietWave = Math.sin(needle.fromVoice * 4.5 - seconds * 3.2)
  const quietness = Math.max(0, 1 - heard * 4)

  return {
    turn:
      straight +
      tremble * heard * 1.1 +
      quietWave * quietness * QUIET_WAVE * 0.8,
    strength:
      0.25 +
      nearness * 0.3 +
      heard * 0.6 +
      Math.max(0, quietWave) * quietness * QUIET_WAVE,
    glow: Math.min(1, heard * (0.5 + nearness * 1.5)),
  }
}

// Three hidden magnets that wander. The second one pulls the other way.
function placeMagnets(seconds: number): Magnet[] {
  const way = seconds + 7

  return [
    {
      right: 0.56 * Math.sin(way * 0.53 + 0.4),
      down: 0.5 * Math.cos(way * 0.71),
      charge: 1,
    },
    {
      right: -0.58 * Math.sin(way * 0.61 + 0.9),
      down: 0.52 * Math.sin(way * 0.47 + 2.2),
      charge: -1,
    },
    {
      right: 0.62 * Math.cos(way * 0.43 + 1.9),
      down: -0.56 * Math.sin(way * 0.57 + 0.5),
      charge: 0.8,
    },
  ]
}

function aimAlongMagnets(
  needle: Needle,
  magnets: readonly Magnet[],
): NeedleAim {
  let right = 0
  let down = 0

  for (const magnet of magnets) {
    const wayRight = needle.right - magnet.right
    const wayDown = needle.down - magnet.down
    const distance = wayRight * wayRight + wayDown * wayDown + 0.006

    right += (wayRight * magnet.charge) / distance
    down += (wayDown * magnet.charge) / distance
  }

  const force = Math.hypot(right, down)

  return {
    turn: Math.atan2(down, right),
    strength: Math.min(1, 0.12 + force * 0.11),
    glow: Math.max(0, Math.min(1, (force - 4.5) * 0.3)),
  }
}

// Every word is a ring of turning needles that runs from the middle outward.
// In a pause soft rings follow, so the answer does not freeze.
function aimOutward(
  field: NeedleField,
  needle: Needle,
  seconds: number,
): NeedleAim {
  const heard = hearPast(field, needle.fromMiddle / RING_SPEED)
  const quietWave = Math.sin(needle.fromMiddle * 6 - seconds * 4)
  const quietRing = Math.max(0, quietWave) ** 2 * QUIET_WAVE
  const ring = Math.max(heard, quietRing)

  return {
    turn: Math.atan2(needle.down, needle.right) + ring * 1.9,
    strength: 0.22 + ring * 0.85,
    glow: Math.min(1, heard * 1.5),
  }
}
