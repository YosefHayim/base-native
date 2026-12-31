import { FULL_TURN } from '../motion/angles'
import {
  type ArchedRay,
  MIDDLE,
  MOON_RADIUS,
  type OpenRay,
  SHEET_SIDE,
  writeArchedRay,
  writeOpenRay,
} from './eclipse-rays'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

export interface Corona {
  // How long each ray is and how fast that changes, in widths of the moon.
  lengths: number[]
  speeds: number[]
  // How much each state shapes the light now. Together they are 1.
  shares: Record<VoiceOrbState, number>
  // The voice of the last moments, the newest first.
  heardLevels: number[]
  secondsUnheard: number
  seconds: number
  secondsOfThinking: number
}

interface Spot {
  x: number
  y: number
  radius: number
}

export interface CoronaPicture {
  openRays: string
  archedRays: string
  rayWidth: number
  sun: Spot
  // Between the moon and its light.
  gapRadius: number
  ringRadius: number
  ringWidth: number
  ringOpacity: number
  brightRingOpacity: number
  beads: string
  flare: string
  diamond: Spot
}

interface Ray {
  angle: number
  // Its own number from 0 to 1, for what differs from ray to ray.
  own: number
  isArched: boolean
  archNumber: number
  archWidth: number
  fromArchMiddle: number
  stiffness: number
}

const BELOW = Math.PI / 2
const DIAMOND_ANGLE = -0.82

const RAY_COUNT = 240
const LONGEST_RAY = 1.16
const STATE_SECONDS = 0.3

// A small drawing shows fewer and heavier rays.
const SMALL_SIDE = 100
const MIDDLE_SIDE = 180

const HEARING_STEP = 1 / 60
const HEARD_STEPS = 50
const SECONDS_AROUND_MOON = 0.75

// The magnetic field gathers the rays: in how many places around the moon, how
// strongly, and how those places drift.
const GATHERINGS = [
  { count: 2, pull: 0.16, drift: 0.05, start: 0.6 },
  { count: 3, pull: 0.17, drift: -0.07, start: 2.1 },
  { count: 5, pull: 0.1, drift: 0.09, start: 4.4 },
]

// Thinking: rays bend back to the sun as arches, one group beside the other.
// These are the shares of the edge that each group takes.
const ARCH_SHARES = [0.2, 0.09, 0.15, 0.12, 0.19, 0.08, 0.17]
const MOON_SECONDS = 9
const MOON_REACH = 58
const BEAD_COUNT = 40
const FLARE_POINTS = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7]
const FLARE_POINT_TURN = 0.2

const STILL_LEVEL = 0.62
const STILL_SECONDS_OF_THINKING = 4.6

const rays = createRays()
const beadPlaces = Array.from(
  { length: BEAD_COUNT },
  function addPlace(_, bead) {
    return {
      angle: ((bead + 0.8 * scatter(bead + 50)) / BEAD_COUNT) * FULL_TURN,
      depth: scatter(bead + 77),
    }
  },
)

// Always the same number between 0 and 1, so every first picture is equal.
function scatter(seed: number): number {
  const wave = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return wave - Math.floor(wave)
}

function createRays(): Ray[] {
  const createdRays: Ray[] = []
  let archStart = 0

  for (const [archNumber, share] of ARCH_SHARES.entries()) {
    const rayCount = Math.round(share * RAY_COUNT)
    const archWidth = share * FULL_TURN

    for (const place of Array(rayCount).keys()) {
      const rayNumber = createdRays.length
      const isArched = rayNumber % 3 == 1
      let way = (place + 0.5) / rayCount

      // Open rays stand less evenly than arches, like light in a photo.
      if (isArched == false) {
        way += (0.8 * (scatter(rayNumber + 900) - 0.5)) / rayCount
      }

      createdRays.push({
        angle: archStart + way * archWidth,
        own: scatter(rayNumber),
        isArched,
        archNumber,
        archWidth,
        fromArchMiddle: (way - 0.5) * archWidth,
        stiffness: 60 + 90 * scatter(rayNumber + 1700),
      })
    }

    archStart += archWidth
  }

  return createdRays
}

export function createCorona(state: VoiceOrbState): Corona {
  const isTalking = state == 'listening' || state == 'speaking'
  const corona: Corona = {
    lengths: [],
    speeds: Array(rays.length).fill(0),
    shares: { idle: 0, listening: 0, thinking: 0, speaking: 0, [state]: 1 },
    heardLevels: Array(HEARD_STEPS).fill(0),
    secondsUnheard: 0,
    seconds: 0,
    secondsOfThinking: 0,
  }

  if (isTalking) {
    corona.heardLevels = corona.heardLevels.map(function speakWord(_, moment) {
      return STILL_LEVEL * (0.72 + 0.28 * Math.cos(moment * 0.22))
    })
  }

  if (state == 'thinking') {
    corona.secondsOfThinking = STILL_SECONDS_OF_THINKING
  }

  corona.lengths = rays.map(function growRay(ray) {
    return pickLength(corona, ray)
  })

  return corona
}

// How far apart two directions are, from minus half a turn to half a turn.
function turnBetween(from: number, to: number): number {
  const turn = (to - from) / FULL_TURN

  return (turn - Math.round(turn)) * FULL_TURN
}

function hearBefore({ heardLevels }: Corona, seconds: number): number {
  const place = Math.min(HEARD_STEPS - 1, seconds / HEARING_STEP)
  const newer = Math.floor(place)
  const newerLevel = heardLevels[newer] ?? 0
  const olderLevel = heardLevels[newer + 1] ?? newerLevel

  return newerLevel + (olderLevel - newerLevel) * (place - newer)
}

function pickLength(corona: Corona, ray: Ray): number {
  const { shares, seconds, secondsOfThinking } = corona
  const { angle, own } = ray
  let length = 0

  if (shares.idle > 0.001) {
    const breath = 0.022 * Math.sin(seconds * 1.1 + angle)

    length += shares.idle * (0.1 + breath + 0.02 * own)
  }

  // The voice comes from below and climbs up both sides.
  if (shares.listening > 0.001) {
    const away = Math.abs(turnBetween(BELOW, angle))
    const heard = hearBefore(corona, (away / Math.PI) * SECONDS_AROUND_MOON)
    const nearVoice = Math.exp(-away * away * 0.9)
    const pull = heard ** 0.7 * (0.12 + 1.15 * nearVoice) * (0.45 + 0.55 * own)

    length += shares.listening * (0.07 + 0.2 * nearVoice + pull)
  }

  // A long streamer stands on top of every arch and slowly grows and shrinks.
  if (shares.thinking > 0.001) {
    const besideStreamer = ray.fromArchMiddle / (ray.archWidth * 0.24)
    const tide = Math.sin(secondsOfThinking * 0.7 + ray.archNumber * 1.9)
    const streamer = Math.exp(-(besideStreamer ** 2)) * (0.8 + 0.2 * tide)
    const height = streamer * (0.3 + ray.archWidth * 0.6) * (0.5 + 0.5 * own)

    length += shares.thinking * (0.2 + 0.2 * own + height)
  }

  if (shares.speaking > 0.001) {
    const away = Math.abs(turnBetween(DIAMOND_ANGLE, angle))
    const said = hearBefore(corona, (away / Math.PI) * SECONDS_AROUND_MOON)
    const wave = said ** 0.8 * (0.35 + 0.75 * own)

    length += shares.speaking * (0.26 + 0.14 * own + wave)
  }

  return Math.min(LONGEST_RAY, length)
}

export function moveCorona(
  corona: Corona,
  { state, level, step }: SceneMoment,
) {
  const { lengths, speeds, shares } = corona
  const change = Math.min(1, step / STATE_SECONDS)

  corona.seconds += step
  shares.idle -= shares.idle * change
  shares.listening -= shares.listening * change
  shares.thinking -= shares.thinking * change
  shares.speaking -= shares.speaking * change
  shares[state] += change

  if (state == 'thinking') {
    corona.secondsOfThinking += step
  }

  hearVoice(corona, level, step)

  for (const [rayNumber, ray] of rays.entries()) {
    const length = lengths[rayNumber] ?? 0
    const speed = speeds[rayNumber] ?? 0
    const pull = (pickLength(corona, ray) - length) * ray.stiffness
    const newSpeed = speed + (pull - speed * 13) * step

    speeds[rayNumber] = newSpeed
    lengths[rayNumber] = length + newSpeed * step
  }
}

function hearVoice(corona: Corona, level: number, step: number) {
  corona.secondsUnheard += step

  while (corona.secondsUnheard >= HEARING_STEP) {
    corona.secondsUnheard -= HEARING_STEP
    corona.heardLevels.pop()
    corona.heardLevels.unshift(level)
  }
}

export function drawCorona(corona: Corona, side: number): CoronaPicture {
  const { shares, secondsOfThinking } = corona
  const unitsPerPoint = SHEET_SIDE / side
  const gapRadius = MOON_RADIUS + 10 + unitsPerPoint
  const ringWidth =
    unitsPerPoint * (0.9 + 0.7 * shares.speaking - 0.4 * shares.thinking)
  const ringRadius = gapRadius + ringWidth / 2
  const rayWidth = unitsPerPoint * (0.7 + 24 / side)

  // The moon moves off the sun, and a crescent of light runs around its edge.
  const crossing = (secondsOfThinking / MOON_SECONDS) * FULL_TURN
  const moonReach = Math.max(MOON_REACH, unitsPerPoint * 2) * shares.thinking
  const sunX = Math.cos(crossing) * moonReach
  const sunY = Math.sin(crossing + 0.5) * moonReach * 0.8

  const said = hearBefore(corona, 0)
  const flareStrength = (0.5 + 0.5 * said) * shares.speaking
  const diamond = {
    x: MIDDLE + Math.cos(DIAMOND_ANGLE) * ringRadius,
    y: MIDDLE + Math.sin(DIAMOND_ANGLE) * ringRadius,
    radius: Math.max(80, unitsPerPoint * 3.4) * flareStrength,
  }

  return {
    ...drawRays(corona, { side, rayWidth, footRadius: gapRadius + ringWidth }),
    rayWidth,
    sun: { x: MIDDLE + sunX, y: MIDDLE + sunY, radius: gapRadius },
    gapRadius,
    ringRadius,
    ringWidth,
    ringOpacity: 1 - shares.speaking - 0.75 * shares.thinking,
    brightRingOpacity: shares.speaking,
    beads: drawBeads(gapRadius, {
      openAngle: Math.atan2(sunY, sunX),
      light: shares.thinking,
      largest: Math.max(30, unitsPerPoint * 1.3),
    }),
    flare: drawFlare(diamond, flareStrength),
    diamond,
  }
}

interface RayLook {
  side: number
  rayWidth: number
  footRadius: number
}

function drawRays(corona: Corona, { side, rayWidth, footRadius }: RayLook) {
  const { lengths, shares } = corona
  const fieldStrength = 0.75 * shares.speaking + 0.4 * shares.listening
  const raysPerShownRay = countRaysPerShownRay(side)
  const closings = ARCH_SHARES.map(function readClosing(_, archNumber) {
    return closeArch(corona, archNumber)
  })
  let openShare = 1

  // On a small drawing only the arches and the crescent say that it thinks, so
  // nobody takes it for the burst of a voice.
  if (side < SMALL_SIDE) {
    openShare -= 0.62 * shares.thinking
  }

  let openRays = ''
  let archedRays = ''

  for (const [rayNumber, ray] of rays.entries()) {
    const isShown = Math.floor(rayNumber / 3) % raysPerShownRay == 0

    if (isShown == false) {
      continue
    }

    const { angle, fromArchMiddle } = ray
    const lean = -0.5 * Math.sin(turnBetween(BELOW, angle)) * shares.listening
    let turn = lean

    if (fieldStrength > 0.001) {
      turn -= gatherRay(angle, corona.seconds) * fieldStrength
    }

    const openRay: OpenRay = {
      angle,
      length: Math.max(0.02, lengths[rayNumber] ?? 0) * openShare,
      turn,
      streamerTurn: -0.86 * fromArchMiddle * shares.thinking,
      footRadius,
    }

    if (ray.isArched) {
      const arch: ArchedRay = {
        ...openRay,
        fromArchMiddle,
        closing: closeRay(closings[ray.archNumber] ?? 0, ray),
      }

      archedRays += writeArchedRay(arch)
    } else {
      openRays += writeOpenRay(openRay, rayWidth * 1.5)
    }
  }

  return { openRays, archedRays }
}

function countRaysPerShownRay(side: number): number {
  if (side < SMALL_SIDE) {
    return 3
  }

  if (side < MIDDLE_SIDE) {
    return 2
  }

  return 1
}

function gatherRay(angle: number, seconds: number): number {
  let gathered = 0

  for (const { count, pull, drift, start } of GATHERINGS) {
    const place = count * (angle + drift * seconds) + start

    gathered += (pull * Math.sin(place) * 2.1) / count
  }

  return gathered
}

// How far the rays of one group are arches, from 0 to 1.
function closeArch({ secondsOfThinking, shares }: Corona, archNumber: number) {
  const wave = Math.sin(secondsOfThinking * 0.9 + archNumber * 2.4 - 0.4)
  const closing = Math.min(1, Math.max(0, wave * 1.4 + 0.6))

  return closing * shares.thinking
}

// The low arches in the middle close first, so no ray crosses another.
function closeRay(closing: number, { fromArchMiddle, archWidth }: Ray): number {
  const fromMiddle = (2 * Math.abs(fromArchMiddle)) / archWidth

  return Math.min(1, Math.max(0, closing * 1.7 - fromMiddle * 0.7))
}

interface EdgeLight {
  openAngle: number
  light: number
  largest: number
}

// Light that shines through the valleys on the edge of the moon.
function drawBeads(
  radius: number,
  { openAngle, light, largest }: EdgeLight,
): string {
  let beads = ''

  for (const { angle, depth } of beadPlaces) {
    const away = turnBetween(openAngle, angle)
    const shine = Math.exp(-away * away * 1.6) * 1.4 - depth * 0.95
    const beadRadius = Math.round(shine * light * largest)

    if (beadRadius > 3) {
      const x = Math.round(MIDDLE + Math.cos(angle) * radius) - beadRadius
      const y = Math.round(MIDDLE + Math.sin(angle) * radius)
      const arc = `a${beadRadius} ${beadRadius} 0 0 1`

      beads += `M${x} ${y}${arc} ${2 * beadRadius} 0${arc}-${2 * beadRadius} 0z`
    }
  }

  return beads
}

// The star of the diamond: thin points, the longest away from the moon.
function drawFlare({ x, y, radius }: Spot, strength: number): string {
  let flare = ''

  if (strength < 0.01) {
    return flare
  }

  for (const point of FLARE_POINTS) {
    const away = point * FLARE_POINT_TURN
    const angle = DIAMOND_ANGLE + away
    let length = 660 * Math.cos(away) ** 5

    if (point % 2 != 0) {
      length *= 0.5
    }

    const reach = radius + length * strength
    const sideX = Math.round(Math.sin(angle) * radius * 0.22)
    const sideY = Math.round(Math.cos(angle) * radius * 0.22)
    const tipX = Math.round(Math.cos(angle) * reach)
    const tipY = Math.round(Math.sin(angle) * reach)

    flare += `M${Math.round(x) - sideX} ${Math.round(y) + sideY}l${tipX + sideX} ${tipY - sideY} ${sideX - tipX} ${-sideY - tipY}z`
  }

  return flare
}
