import { keepBetween } from '../device/keep-between'
import { FULL_TURN } from '../motion/angles'
import {
  type Drop,
  drawMetal,
  EYE_HEIGHT,
  type MetalPicture,
} from './mercury-metal'
import { drawVoiceRings, type VoiceRing } from './mercury-rings'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

// A bit of metal: where it lies on the table from the middle, how fast it
// rolls and how much of all the metal it is.
interface Bead {
  x: number
  depth: number
  speedX: number
  speedDepth: number
  metal: number
}

interface TablePlace {
  x: number
  depth: number
}

export interface Puddle {
  core: Bead
  beads: Bead[]
  // How much each state shapes the metal now. Together they are 1.
  shares: Record<VoiceOrbState, number>
  seconds: number
  // The voice with weight: it swings a little when it stops.
  loudness: number
  loudnessSpeed: number
  secondsOfThinking: number
  secondsOfSpeaking: number
}

export const SHEET_SIDE = 2600

const MIDDLE = SHEET_SIDE / 2
// The moment that shows each state best when nothing may move.
const STILL_SECONDS = { idle: 1, listening: 1.16, thinking: 3.6, speaking: 1 }
const STILL_LEVEL = 0.6

const BEAD_COUNT = 10
const FULL_RADIUS = 800
// Flat metal spreads almost like paint, so the width grows with this power.
const SPREAD_POWER = 0.46

// Thinking: the metal halves again and again. Each halving has its own
// direction, width and moment, so other halves meet every time.
const HALVINGS = [
  { angle: 0.3, reach: 460, turning: 0.16, start: 0 },
  { angle: 1.75, reach: 430, turning: 0.2, start: 0.13 },
  { angle: 0.9, reach: 210, turning: -0.24, start: 0.34 },
]
const HALVING_SECONDS = 7.6
const HALVING_OPEN_SHARE = 0.72
const HALVING_MOVE_SHARE = 0.18

// Speaking: all beads leave as a ring and come back.
const RING_SECONDS = 1.45
const RING_FLIGHT_SHARE = 0.86
const RING_REACH = 1000
const SECONDS_BEFORE_FIRST_RING = 0.35

const STATE_SECONDS = 0.28
const SWINGS_PER_SECOND = 2.6
// Metal that listens pulls together, stands up and trembles, also before the
// first word.
const QUIET_TENSION = 0.4
const QUIET_HEIGHT = 0.75

const METAL_BY_STATE = {
  idle: { core: 0.5, beads: 0.5 },
  listening: { core: 0.5, beads: 0.5 },
  thinking: { core: 0.01, beads: 0.99 },
  speaking: { core: 0.4, beads: 0.36 },
}

export function createPuddle(state: VoiceOrbState): Puddle {
  const metal = METAL_BY_STATE[state]
  const seconds = STILL_SECONDS[state]
  const puddle: Puddle = {
    core: createBead({ x: 0, depth: 0 }, metal.core),
    beads: [],
    shares: { idle: 0, listening: 0, thinking: 0, speaking: 0, [state]: 1 },
    seconds,
    loudness: 0,
    loudnessSpeed: 0,
    secondsOfThinking: 0,
    secondsOfSpeaking: 0,
  }

  if (state == 'listening') {
    puddle.loudness = STILL_LEVEL
  }

  if (state == 'thinking') {
    puddle.secondsOfThinking = seconds
  }

  if (state == 'speaking') {
    puddle.loudness = STILL_LEVEL
    puddle.secondsOfSpeaking = seconds
  }

  puddle.beads = placeBeads(puddle).map(function layBead(place) {
    return createBead(place, metal.beads / BEAD_COUNT)
  })
  hideCore(puddle)

  return puddle
}

function createBead({ x, depth }: TablePlace, metal: number): Bead {
  return { x, depth, speedX: 0, speedDepth: 0, metal }
}

export function movePuddle(
  puddle: Puddle,
  { state, level, step }: SceneMoment,
) {
  puddle.seconds += step
  puddle.loudnessSpeed +=
    ((level - puddle.loudness) * 260 - puddle.loudnessSpeed * 21) * step
  puddle.loudness += puddle.loudnessSpeed * step

  movePuddleToState(puddle, state, step)

  const { core, beads, shares } = puddle
  const metal = shareMetal(shares)

  for (const [beadNumber, goal] of placeBeads(puddle).entries()) {
    const bead = beads[beadNumber] ?? core

    // The eight parts are not equally heavy, so they never arrive in step.
    const ownWeight = Math.sin((beadNumber % 8) * 2.4) * shares.thinking
    const weight = 1 + 0.5 * ownWeight - 0.55 * shares.speaking

    rollBead(bead, goal, { step, weight })
    bead.metal +=
      (metal.beads / BEAD_COUNT - bead.metal) * Math.min(1, step * 6)
  }

  hideCore(puddle)
  core.metal += (metal.core - core.metal) * Math.min(1, step * 6)
}

// While it thinks, the core has almost no metal and hides in one part.
function hideCore({ core, beads, shares }: Puddle) {
  const host = beads[0] ?? core

  core.x = host.x * shares.thinking
  core.depth = host.depth * shares.thinking
}

function movePuddleToState(puddle: Puddle, state: VoiceOrbState, step: number) {
  const { shares } = puddle
  const change = Math.min(1, step / STATE_SECONDS)

  shares.idle -= shares.idle * change
  shares.listening -= shares.listening * change
  shares.thinking -= shares.thinking * change
  shares.speaking -= shares.speaking * change
  shares[state] += change

  // Thinking and speaking start again from one drop.
  if (state == 'thinking') {
    puddle.secondsOfThinking += step
  } else if (shares.thinking < 0.02) {
    puddle.secondsOfThinking = 0
  }

  if (state == 'speaking') {
    puddle.secondsOfSpeaking += step
  } else if (shares.speaking < 0.02) {
    puddle.secondsOfSpeaking = 0
  }
}

function shareMetal(shares: Record<VoiceOrbState, number>) {
  const restingShare = shares.idle + shares.listening
  const { idle, thinking, speaking } = METAL_BY_STATE

  return {
    core:
      idle.core * restingShare +
      thinking.core * shares.thinking +
      speaking.core * shares.speaking,
    beads:
      idle.beads * restingShare +
      thinking.beads * shares.thinking +
      speaking.beads * shares.speaking,
  }
}

// Where every bead wants to be now.
function placeBeads(puddle: Puddle): TablePlace[] {
  const halvings = placeHalvings(puddle)
  const ring = throwRing(puddle)

  return Array.from({ length: BEAD_COUNT }, function placeBead(_, beadNumber) {
    const angle = ((beadNumber + ring.turn) / BEAD_COUNT) * FULL_TURN
    let x = Math.cos(angle) * ring.reach
    let depth = Math.sin(angle) * ring.reach

    for (const [halvingNumber, halving] of halvings.entries()) {
      const isFirstHalf = Math.floor(beadNumber / 2 ** halvingNumber) % 2 == 0

      if (isFirstHalf) {
        x += halving.x
        depth += halving.depth
      } else {
        x -= halving.x
        depth -= halving.depth
      }
    }

    return { x, depth }
  })
}

function placeHalvings({ secondsOfThinking, shares }: Puddle): TablePlace[] {
  return HALVINGS.map(function placeHalving({ angle, reach, turning, start }) {
    const turnedAngle = angle + secondsOfThinking * turning
    const openness = openHalving(secondsOfThinking / HALVING_SECONDS - start)
    const openReach = reach * openness * shares.thinking

    return {
      x: Math.cos(turnedAngle) * openReach,
      depth: Math.sin(turnedAngle) * openReach,
    }
  })
}

// 0 while the halves are together, 1 while they are apart.
function openHalving(round: number): number {
  const way = round - Math.floor(round)

  if (round < 0 || way > HALVING_OPEN_SHARE) {
    return 0
  }

  const opening = smoothShare(way / HALVING_MOVE_SHARE)
  const closing = smoothShare((HALVING_OPEN_SHARE - way) / HALVING_MOVE_SHARE)

  return opening * closing
}

function throwRing({ secondsOfSpeaking, shares, loudness }: Puddle) {
  const round = (secondsOfSpeaking - SECONDS_BEFORE_FIRST_RING) / RING_SECONDS
  const ringNumber = Math.floor(round)

  // Every second ring leaves through the gaps of the one before.
  const turn = (ringNumber % 2) * 0.5

  if (round < 0) {
    return { reach: 0, turn }
  }

  const way = Math.min(1, (round - ringNumber) / RING_FLIGHT_SHARE)
  const strength = 0.78 + 0.22 * limitShare(loudness * 1.5)

  return {
    reach: RING_REACH * Math.sin(way * Math.PI) * strength * shares.speaking,
    turn,
  }
}

interface Pull {
  step: number
  weight: number
}

function rollBead(bead: Bead, goal: TablePlace, { step, weight }: Pull) {
  const stiffness = 70 / weight
  const friction = 11 / Math.sqrt(weight)
  const pullX = (goal.x - bead.x) * stiffness - bead.speedX * friction
  const pullDepth =
    (goal.depth - bead.depth) * stiffness - bead.speedDepth * friction

  bead.speedX += pullX * step
  bead.speedDepth += pullDepth * step
  bead.x += bead.speedX * step
  bead.depth += bead.speedDepth * step
}

interface PuddlePicture extends MetalPicture {
  rings: VoiceRing[]
}

export function drawPuddle(puddle: Puddle): PuddlePicture {
  const drops = collectDrops(puddle)
  const [mainDrop] = drops
  const strength = puddle.shares.listening * (0.3 + 0.7 * readLoudness(puddle))
  let rings: VoiceRing[] = []

  if (mainDrop != null && strength > 0.02) {
    rings = drawVoiceRings(mainDrop, { seconds: puddle.seconds, strength })
  }

  return { ...drawMetal(drops), rings }
}

// Quiet words have to show too.
function readLoudness(puddle: Puddle): number {
  return limitShare(puddle.loudness) ** 0.7
}

// Bits of metal in the same place are one drop with all their metal.
export function collectDrops(puddle: Puddle): Drop[] {
  const { core, beads, shares, seconds } = puddle
  const coreRadius = spreadMetal(core.metal)
  const beadRadius = spreadMetal(beads[0]?.metal ?? 0)
  const coreIsMuchLarger = smoothShare((coreRadius / beadRadius - 1.6) / 0.8)
  const drops: Drop[] = []

  const loudness = readLoudness(puddle)
  const tension =
    shares.listening * (QUIET_TENSION + (1 - QUIET_TENSION) * loudness)
  const uprightness =
    shares.listening * (QUIET_HEIGHT + (1 - QUIET_HEIGHT) * loudness)
  const speech = shares.speaking * loudness
  const breath = Math.sin(seconds * 1.9) * 0.012 * shares.idle

  function shapeDrop(place: TablePlace, metal: number): Drop {
    const radius = spreadMetal(metal)
    const flatness = (radius / 640) ** 2 * (1 - 0.95 * uprightness)

    return {
      x: MIDDLE + place.x,
      y: MIDDLE + place.depth * EYE_HEIGHT,
      radius: radius * (1 + breath - 0.2 * uprightness),
      share: 1,
      roundness: 1 / (1 + flatness),
      star: 0,
      ripple: 0,
    }
  }

  const largerRadius = Math.max(coreRadius, beadRadius)
  let metalAtCore = core.metal

  for (const bead of beads) {
    metalAtCore += bead.metal * measureNearness(bead, core, largerRadius)
  }

  const swing = Math.cos(seconds * SWINGS_PER_SECOND * FULL_TURN)
  const lateSwing = Math.cos(seconds * SWINGS_PER_SECOND * FULL_TURN + 0.9)
  const coreShare = core.metal / metalAtCore

  drops.push({
    ...shapeDrop(core, metalAtCore),
    share: coreShare + (1 - coreShare) * coreIsMuchLarger,
    // Six waves on the edge. Higher ones would make a nut of the drop.
    star: (0.006 * shares.idle + 0.03 * tension + 0.03 * speech) * swing,
    // More would open a dark hole in the middle, like a mouth.
    ripple: (0.01 * shares.idle + 0.15 * speech) * lateSwing,
  })

  for (const bead of beads) {
    const nearnessToCore = measureNearness(bead, core, coreRadius)
    let metal = core.metal * nearnessToCore

    for (const other of beads) {
      metal += other.metal * measureNearness(bead, other, beadRadius)
    }

    // A small drop under a much larger one is part of it until it comes out.
    const wayOut =
      Math.hypot(bead.x - core.x, bead.depth - core.depth) - coreRadius
    const outside = smoothShare(wayOut / beadRadius / 1.1 + 0.9)
    const share = (bead.metal / metal) * (1 - coreIsMuchLarger * (1 - outside))

    if (share < 0.004) {
      continue
    }

    const drop = { ...shapeDrop(bead, metal), share }
    const twin = drops.find(function isSamePlace(other) {
      return Math.abs(other.x - drop.x) + Math.abs(other.y - drop.y) < 4
    })

    if (twin == null) {
      drops.push(drop)
    } else {
      twin.share += share
    }
  }

  return drops
}

function spreadMetal(metal: number): number {
  return FULL_RADIUS * metal ** SPREAD_POWER
}

// 1 in the same place, 0 once the two only touch.
function measureNearness(
  place: TablePlace,
  other: TablePlace,
  radius: number,
): number {
  const across = place.x - other.x
  const deep = place.depth - other.depth
  const distance = Math.sqrt(across * across + deep * deep)

  return smoothShare(1 - distance / (radius * 1.15))
}

function limitShare(share: number): number {
  return keepBetween(share, 0, 1)
}

function smoothShare(share: number): number {
  const inside = limitShare(share)

  return inside * inside * (3 - 2 * inside)
}
