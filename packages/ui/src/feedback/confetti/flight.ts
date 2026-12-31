import { keepBetween } from '../../device/keep-between'
import { FULL_TURN } from '../../motion/angles'

export type ConfettiPattern = 'burst' | 'cannons' | 'rain'

export type ConfettiShape = 'strip' | 'square' | 'dot' | 'ribbon'

export interface ConfettiOrigin {
  across: number
  down: number
}

export interface ConfettiPlan {
  count: number
  height: number
  origin: ConfettiOrigin
  pattern: ConfettiPattern
  random: () => number
  width: number
}

export interface ConfettiFlight {
  across: number[]
  appearsAt: number
  down: number[]
  endTilt: number
  flipDegrees: number
  shape: ConfettiShape
  size: number
  startTilt: number
}

interface Launch {
  fallSpeed: number
  fromAcross: number
  fromDown: number
  throwAcross: number
  throwDown: number
  waitSeconds: number
}

interface Sway {
  distance: number
  startTurn: number
  turnsEachSecond: number
}

export const LARGEST_CONFETTI_COUNT = 200

const PATTERN_SECONDS = { burst: 3.4, cannons: 3.6, rain: 4.8 }
const CONFETTI_SHAPES: readonly ConfettiShape[] = [
  'strip',
  'strip',
  'square',
  'ribbon',
  'dot',
]

// How quickly the air slows a thrown piece. Higher stops it sooner.
const AIR_RESISTANCE = 3.2
const HALF_TURN = Math.PI
const PIECE_ROOM = 24

const MOMENT_COUNT = 32
const EARLY_MOMENT_POWER = 1.4

// Moments of the shower from 0 to 1. The first ones lie closer together,
// because that is when a piece is fastest.
export const FLIGHT_MOMENTS = Array.from(
  { length: MOMENT_COUNT + 1 },
  function toMoment(_empty, place) {
    return (place / MOMENT_COUNT) ** EARLY_MOMENT_POWER
  },
)

export function readConfettiMilliseconds(pattern: ConfettiPattern): number {
  return PATTERN_SECONDS[pattern] * 1000
}

export function limitConfettiCount(count: number): number {
  const wholeCount = Math.round(count)

  return keepBetween(wholeCount, 0, LARGEST_CONFETTI_COUNT)
}

export function planConfettiFlights(plan: ConfettiPlan): ConfettiFlight[] {
  return Array.from(
    { length: limitConfettiCount(plan.count) },
    function planPiece(_empty, place) {
      const launch = pickLaunch(plan, place)

      return planFlight(plan, launch)
    },
  )
}

function planFlight(plan: ConfettiPlan, launch: Launch): ConfettiFlight {
  const random = plan.random
  const patternSeconds = PATTERN_SECONDS[plan.pattern]

  const sway: Sway = {
    distance: pickBetween(random, 6, 22),
    startTurn: pickBetween(random, 0, FULL_TURN),
    turnsEachSecond: pickBetween(random, 0.35, 0.8),
  }

  function readAcross(moment: number) {
    const seconds = readSecondsInAir(moment * patternSeconds, launch)

    return readAcrossAfter(seconds, launch, sway)
  }

  function readDown(moment: number) {
    const seconds = readSecondsInAir(moment * patternSeconds, launch)

    return readDownAfter(seconds, launch)
  }

  const startTilt = pickBetween(random, 0, 360)
  const tiltTurn = pickBetween(random, -540, 540)

  return {
    across: FLIGHT_MOMENTS.map(readAcross),
    appearsAt: launch.waitSeconds / patternSeconds,
    down: FLIGHT_MOMENTS.map(readDown),
    endTilt: startTilt + tiltTurn,
    flipDegrees: pickBetween(random, 540, 2340),
    shape: pickShape(random),
    size: pickBetween(random, 0.75, 1.3),
    startTilt,
  }
}

function readSecondsInAir(showerSeconds: number, launch: Launch): number {
  return Math.max(showerSeconds - launch.waitSeconds, 0)
}

// Runs from 0 to 1 as the air takes away the speed of the throw.
function readSpentThrow(seconds: number): number {
  return 1 - Math.exp(-AIR_RESISTANCE * seconds)
}

function readAcrossAfter(seconds: number, launch: Launch, sway: Sway): number {
  const spentThrow = readSpentThrow(seconds)
  const swayTurn = sway.startTurn + seconds * sway.turnsEachSecond * FULL_TURN

  // A fast piece flies straight. It sways once it has slowed down.
  const swayAcross = Math.sin(swayTurn) * sway.distance * spentThrow

  return launch.fromAcross + launch.throwAcross * spentThrow + swayAcross
}

function readDownAfter(seconds: number, launch: Launch): number {
  const spentThrow = readSpentThrow(seconds)
  const secondsLostToAir = spentThrow / AIR_RESISTANCE
  const fallen = launch.fallSpeed * (seconds - secondsLostToAir)

  return launch.fromDown + launch.throwDown * spentThrow + fallen
}

function pickLaunch(plan: ConfettiPlan, place: number): Launch {
  switch (plan.pattern) {
    case 'burst':
      return pickBurstLaunch(plan)

    case 'cannons':
      return pickCannonLaunch(plan, place)

    case 'rain':
      return pickRainLaunch(plan)
  }
}

function pickBurstLaunch(plan: ConfettiPlan): Launch {
  const random = plan.random

  // Two numbers together gather most pieces in the middle of the fan.
  const lean = (random() + random() - 1) * HALF_TURN * 0.48
  const strength = pickBetween(random, 0.3, 1)
  const roomAbove = Math.max(plan.origin.down, 0.35) * plan.height

  return {
    fallSpeed: pickBetween(random, 75, 150),
    fromAcross: plan.origin.across * plan.width,
    fromDown: plan.origin.down * plan.height,
    throwAcross: Math.sin(lean) * strength * plan.width * 0.6,
    throwDown: -Math.cos(lean) * strength * roomAbove * 1.45,
    waitSeconds: pickBetween(random, 0, 0.1),
  }
}

function pickCannonLaunch(plan: ConfettiPlan, place: number): Launch {
  const random = plan.random
  const isFromStart = place % 2 == 0
  const lean = pickBetween(random, HALF_TURN * 0.06, HALF_TURN * 0.28)
  const strength = pickBetween(random, 0.4, 1)
  const throwInward = Math.sin(lean) * strength * plan.width * 0.75

  const launch: Launch = {
    fallSpeed: pickBetween(random, 75, 150),
    fromAcross: 0,
    fromDown: plan.height,
    throwAcross: throwInward,
    throwDown: -Math.cos(lean) * strength * plan.height * 1.25,
    waitSeconds: pickBetween(random, 0, 0.3),
  }

  if (isFromStart) {
    return launch
  }

  return { ...launch, fromAcross: plan.width, throwAcross: -throwInward }
}

function pickRainLaunch(plan: ConfettiPlan): Launch {
  const random = plan.random
  const crossingSeconds = pickBetween(random, 2, 2.8)
  const fallSpeed = (plan.height + PIECE_ROOM * 2) / crossingSeconds

  return {
    fallSpeed,
    fromAcross: random() * plan.width,
    fromDown: -PIECE_ROOM,
    throwAcross: 0,
    // Rain is already falling when it comes into view.
    throwDown: fallSpeed / AIR_RESISTANCE,
    waitSeconds: pickBetween(random, 0, 2),
  }
}

function pickShape(random: () => number): ConfettiShape {
  const place = Math.floor(random() * CONFETTI_SHAPES.length)
  const shape = CONFETTI_SHAPES[place]

  if (shape == null) {
    return 'strip'
  }

  return shape
}

function pickBetween(
  random: () => number,
  smallest: number,
  largest: number,
): number {
  return smallest + random() * (largest - smallest)
}
