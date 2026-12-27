import {
  type Figure,
  findStillPlace,
  keepOnPlate,
  type PlatePlace,
  readFigureHeight,
} from './sand-plate-figures'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

// Heights use the same measure as places on the plate.
interface Grain extends PlatePlace {
  height: number
  speedAcross: number
  speedDeep: number
  restingPlace: PlatePlace
  // The new sound reaches each grain a moment later.
  isCalled: boolean
  // An even spread. Every figure is made from it, so no line runs out of sand.
  evenPlace: PlatePlace
  // Where the hand threw it.
  thrownPlace: PlatePlace
  // What makes one grain different from the next.
  weight: number
  looseness: number
  offLine: number
  rhythm: number
}

export interface Sand {
  grains: Grain[]
  state: VoiceOrbState
  figure: Figure
  secondsWithFigure: number
  thoughtNumber: number
  // The voice of the last seconds, the newest first.
  pastLevels: number[]
  secondsUnheard: number
  // Eased amounts from 0 to 1.
  loudness: number
  hearing: number
  speech: number
  // Seen from the side at 0.8, from straight above at 1.57.
  cameraAngle: number
}

interface GrainAim extends PlatePlace {
  hop: number
}

const GRAINS_PER_SIDE = 32

const QUIET_FIGURE: Figure = { n: 0, m: 2, sign: 1 }
const SPEAKING_FIGURE: Figure = { n: 4, m: 6, sign: 1 }

// From the quietest voice to the loudest.
const HEARD_FIGURES: readonly Figure[] = [
  QUIET_FIGURE,
  { n: 2, m: 4, sign: 1 },
  { n: 3, m: 5, sign: 1 },
  { n: 3, m: 7, sign: 1 },
]

const THINKING_FIGURES: readonly Figure[] = [
  { n: 3, m: 5, sign: 1 },
  { n: 2, m: 6, sign: 1 },
  { n: 3, m: 7, sign: -1 },
  { n: 4, m: 7, sign: -1 },
  { n: 3, m: 7, sign: 1 },
  { n: 5, m: 7, sign: -1 },
  { n: 4, m: 8, sign: -1 },
]

const SECONDS_PER_THOUGHT = 2.1
const SECONDS_PER_HEARD_FIGURE = 0.7
const SECONDS_PER_SLIP = 1.7

const SAND_LINE_WIDTH = 0.02

// How strongly a grain is drawn to its place, and how fast it loses speed.
const PULL = 60
const FRICTION = 12.5

const RING_SPEED = 1.5
const REMEMBERED_LEVELS = 60
const LEVELS_PER_SECOND = 60

// Between two words the plate still hums, so it never looks switched off.
const QUIET_RING = 0.42
const QUIET_RINGS_ON_PLATE = 5
const QUIET_RING_PACE = 4.2

const CAMERA_ANGLES = {
  idle: 0.86,
  listening: 0.94,
  thinking: 1.4,
  speaking: 1,
}

// A complete still picture, without playing how the sand got there.
export function createSand(state: VoiceOrbState): Sand {
  const sand: Sand = {
    grains: createGrains(),
    state,
    figure: QUIET_FIGURE,
    secondsWithFigure: 0,
    thoughtNumber: 0,
    pastLevels: Array<number>(REMEMBERED_LEVELS).fill(0),
    secondsUnheard: 0,
    loudness: 0,
    hearing: 0,
    speech: 0,
    cameraAngle: CAMERA_ANGLES[state],
  }

  if (state == 'listening') {
    sand.loudness = 0.45
    sand.hearing = 0.45
  }

  // One word has just left the middle, and the word before is at the rim.
  if (state == 'speaking') {
    sand.speech = 1
    sand.pastLevels = sand.pastLevels.map(function speakWords(_, stepsAgo) {
      return Math.max(0, Math.cos((stepsAgo - 14) * 0.17)) * 0.8
    })
  }

  sand.figure = chooseFigure({ ...sand, secondsWithFigure: 1 })

  for (const grain of sand.grains) {
    callGrain(sand, grain)

    const { across, deep, hop } = aimGrain(sand, grain, 0)

    grain.across = keepOnPlate(across)
    grain.deep = keepOnPlate(deep)
    grain.height = hop
  }

  return sand
}

function createGrains(): Grain[] {
  const random = createFixedRandom(4711)
  const grains: Grain[] = []

  while (grains.length < GRAINS_PER_SIDE * GRAINS_PER_SIDE) {
    const row = Math.floor(grains.length / GRAINS_PER_SIDE)
    const across = pickPlaceInCell(pickColumn(grains.length), random())
    const deep = pickPlaceInCell(row, random())
    const gathered = random() ** 0.75 * 0.94
    const wayToBank = readBank(across) - deep

    const evenPlace = { across: keepOnPlate(across), deep: keepOnPlate(deep) }
    const thrownPlace = {
      across: keepOnPlate(
        across * (1 - gathered * 0.22) + (random() - 0.5) * 0.12,
      ),
      deep: keepOnPlate(deep + wayToBank * gathered + (random() - 0.5) * 0.12),
    }

    grains.push({
      ...thrownPlace,
      height: 0,
      speedAcross: 0,
      speedDeep: 0,
      restingPlace: thrownPlace,
      isCalled: true,
      evenPlace,
      thrownPlace,
      weight: 0.55 + random() * 0.9,
      looseness: random() ** 2.2,
      // Most grains lie in the middle of the line, a few stray from it.
      offLine: (random() * 2 - 1) ** 3 * SAND_LINE_WIDTH,
      rhythm: random(),
    })
  }

  return grains
}

// The same numbers every time, so the server and the browser draw one picture.
function createFixedRandom(seed: number) {
  let current = seed

  return function takeRandom() {
    current = (current * 16807) % 2147483647

    return current / 2147483647
  }
}

// Every second row runs back. Grains that follow each other lie side by side,
// which keeps the steps between them, and so the path text, short.
function pickColumn(grainNumber: number): number {
  const row = Math.floor(grainNumber / GRAINS_PER_SIDE)
  const column = grainNumber % GRAINS_PER_SIDE

  if (row % 2 == 0) {
    return column
  }

  return GRAINS_PER_SIDE - 1 - column
}

function pickPlaceInCell(cell: number, shareOfCell: number): number {
  return ((cell + shareOfCell) / GRAINS_PER_SIDE) * 2 - 1
}

// The curved bank that one sweep of the hand leaves.
function readBank(across: number): number {
  return 0.42 * Math.sin(across * 2.5 + 0.35)
}

export function moveSand(sand: Sand, moment: SceneMoment) {
  const { seconds, step } = moment

  hearVoice(sand, moment)
  easeMood(sand, moment)
  soundPlate(sand, moment)

  const speedKept = 1 - Math.min(0.9, step * FRICTION)
  const landingShare = Math.min(1, step * 22)

  for (const grain of sand.grains) {
    if (grain.isCalled == false) {
      callGrainInTime(sand, grain)
    }

    const aim = aimGrain(sand, grain, seconds)
    const wayAcross = aim.across - grain.across
    const wayDeep = aim.deep - grain.deep
    const push = (PULL / grain.weight) * step

    grain.speedAcross = (grain.speedAcross + wayAcross * push) * speedKept
    grain.speedDeep = (grain.speedDeep + wayDeep * push) * speedKept
    grain.across = keepOnPlate(grain.across + grain.speedAcross * step)
    grain.deep = keepOnPlate(grain.deep + grain.speedDeep * step)

    // A grain on its way jumps, and lands when it gets there.
    const wayLeft = Math.sqrt(wayAcross * wayAcross + wayDeep * wayDeep)
    const beat = Math.sin(seconds * (7 + grain.rhythm * 5) + grain.rhythm * 9)
    const jump = Math.min(0.25, wayLeft * 0.5) * Math.abs(beat)

    grain.height += (jump + aim.hop - grain.height) * landingShare
  }
}

function hearVoice(sand: Sand, { level, step }: SceneMoment) {
  sand.secondsUnheard += step

  while (sand.secondsUnheard >= 1 / LEVELS_PER_SECOND) {
    sand.secondsUnheard -= 1 / LEVELS_PER_SECOND
    sand.pastLevels.unshift(level)
    sand.pastLevels.pop()
  }
}

function easeMood(sand: Sand, { state, level, step }: SceneMoment) {
  let wantedHearing = 0
  let wantedSpeech = 0
  let loudnessPace = 1.6

  if (state == 'listening') {
    wantedHearing = level
  }

  if (state == 'speaking') {
    wantedSpeech = 1
  }

  // Loudness rises with a word and fades slowly after it.
  if (level > sand.loudness) {
    loudnessPace = 9
  }

  sand.hearing = easeTowards(sand.hearing, wantedHearing, step * 16)
  sand.speech = easeTowards(sand.speech, wantedSpeech, step * 5)
  sand.loudness = easeTowards(sand.loudness, level, step * loudnessPace)
  sand.cameraAngle = easeTowards(
    sand.cameraAngle,
    CAMERA_ANGLES[state],
    step * 2.6,
  )
}

function easeTowards(current: number, wanted: number, share: number): number {
  return current + (wanted - current) * Math.min(1, share)
}

// A new sound sends every grain to a new place.
function soundPlate(sand: Sand, { state, step }: SceneMoment) {
  const isNewState = state != sand.state

  sand.state = state
  sand.secondsWithFigure += step

  if (isNewState) {
    sand.thoughtNumber = 0
  } else if (
    state == 'thinking' &&
    sand.secondsWithFigure > SECONDS_PER_THOUGHT
  ) {
    sand.thoughtNumber += 1
  }

  const figure = chooseFigure(sand)

  if (isNewState == false && figure == sand.figure) {
    return
  }

  sand.figure = figure
  sand.secondsWithFigure = 0

  for (const grain of sand.grains) {
    grain.isCalled = false
  }
}

function chooseFigure(sand: Sand): Figure {
  if (sand.state == 'speaking') {
    return SPEAKING_FIGURE
  }

  if (sand.state == 'thinking') {
    const thought = sand.thoughtNumber % THINKING_FIGURES.length

    return THINKING_FIGURES[thought] ?? QUIET_FIGURE
  }

  if (sand.state == 'listening') {
    if (sand.secondsWithFigure < SECONDS_PER_HEARD_FIGURE) {
      return sand.figure
    }

    const loudest = HEARD_FIGURES.length - 1
    const heard = Math.min(loudest, Math.floor(sand.loudness * 5.2))

    return HEARD_FIGURES[heard] ?? QUIET_FIGURE
  }

  return QUIET_FIGURE
}

// A sound starts in the middle and calls the sand ring by ring.
function callGrainInTime(sand: Sand, grain: Grain) {
  let secondsToRim = 0.2

  if (sand.state == 'thinking') {
    secondsToRim = 0.75
  }

  const fromMiddle = Math.hypot(grain.across, grain.deep)

  if (sand.secondsWithFigure >= fromMiddle * secondsToRim) {
    callGrain(sand, grain)
  }
}

function callGrain(sand: Sand, grain: Grain) {
  grain.isCalled = true

  if (sand.state == 'idle') {
    grain.restingPlace = grain.thrownPlace

    return
  }

  grain.restingPlace = findStillPlace(sand.figure, {
    place: grain.evenPlace,
    offLine: grain.offLine,
  })
}

function aimGrain(sand: Sand, grain: Grain, seconds: number): GrainAim {
  if (sand.state == 'idle') {
    return slideInBank(grain, seconds)
  }

  if (sand.state == 'listening') {
    return throwLooseGrain(sand, grain, seconds)
  }

  if (sand.state == 'speaking') {
    return liftWithRing(sand, grain, seconds)
  }

  return { ...grain.restingPlace, hop: 0 }
}

// Every few seconds a small patch of the resting bank gives way.
function slideInBank(grain: Grain, seconds: number): GrainAim {
  const { across, deep } = grain.restingPlace

  if (grain.rhythm > 0.3) {
    return { across, deep, hop: 0 }
  }

  const slipNumber = Math.floor(seconds / SECONDS_PER_SLIP)
  const slipProgress = seconds / SECONDS_PER_SLIP - slipNumber
  const slipAcross = Math.sin(slipNumber * 2.4) * 0.75
  const fromSlipAcross = across - slipAcross
  const fromSlipDeep = deep - readBank(slipAcross)

  if (Math.hypot(fromSlipAcross, fromSlipDeep) > 0.18) {
    return { across, deep, hop: 0 }
  }

  const slide = Math.sin(slipProgress * Math.PI) * 0.9

  return {
    across: across + fromSlipAcross * slide,
    deep: deep + (fromSlipDeep + 0.05) * slide,
    hop: 0,
  }
}

// The voice throws the loose grains back up from the lines. While it is quiet,
// soft rings run from the rim to the middle: the plate waits for the next word.
function throwLooseGrain(sand: Sand, grain: Grain, seconds: number): GrainAim {
  const { across, deep } = grain.restingPlace
  const { evenPlace, looseness, rhythm } = grain
  const thrownOff = sand.hearing * looseness
  const beat = Math.abs(Math.sin(seconds * 13 + rhythm * Math.PI))
  const quietRing = readQuietRing(sand, Math.hypot(across, deep), seconds)
  const inward = 1 - quietRing * 0.12

  return {
    across: (across + (evenPlace.across - across) * thrownOff) * inward,
    deep: (deep + (evenPlace.deep - deep) * thrownOff) * inward,
    hop: thrownOff * 0.3 * beat + quietRing * (0.09 + looseness * 0.24),
  }
}

// Each word runs through the figure as a ring, from the middle outward.
function liftWithRing(sand: Sand, grain: Grain, seconds: number): GrainAim {
  const { across, deep } = grain.restingPlace
  const fromMiddle = Math.hypot(across, deep)
  const stepsAgo = Math.floor((fromMiddle / RING_SPEED) * LEVELS_PER_SECOND)
  const heardRing = sand.pastLevels[stepsAgo] ?? 0
  const quietRing = readQuietRing(sand, fromMiddle, -seconds)
  const ring = Math.max(heardRing, quietRing) * sand.speech
  const outward = 1 + ring * 0.13

  return {
    across: across * outward,
    deep: deep * outward,
    hop: ring * (0.1 + grain.looseness * 0.16),
  }
}

// The rings run inward while the seconds rise, and outward while they fall.
function readQuietRing(sand: Sand, fromMiddle: number, seconds: number) {
  const wave = Math.sin(
    fromMiddle * QUIET_RINGS_ON_PLATE + seconds * QUIET_RING_PACE,
  )
  const quietness = Math.max(0, 1 - sand.loudness * 2.5)

  return Math.max(0, wave) ** 2 * QUIET_RING * quietness
}

// How far the rim of the plate swings at this place.
export function readRimSwing(sand: Sand, place: PlatePlace): number {
  let strength = sand.hearing * 0.075

  // The knock that starts a new figure.
  if (sand.state == 'thinking') {
    strength = 0.03 * Math.exp(-sand.secondsWithFigure * 2)
  }

  return strength * readFigureHeight(sand.figure, place)
}
