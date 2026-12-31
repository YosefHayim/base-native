import { Animated } from 'react-native'
import { keepBetween } from '../../device/keep-between'

export type VoiceOrbState = 'idle' | 'listening' | 'thinking' | 'speaking'

export interface OrbMotion {
  // How much of each arrangement shows. Together they are always 1.
  wovenShare: Animated.Value
  inwardShare: Animated.Value
  outwardShare: Animated.Value
  openness: Animated.Value
  light: Animated.Value
  inwardTravel: Animated.Value
  outwardTravel: Animated.Value
  turn: Animated.Value
  breath: Animated.Value
}

type MovingNumber = number | Animated.AnimatedNode

interface VoiceMoment {
  state: VoiceOrbState
  level: number
}

interface Arrangements {
  woven: MovingNumber
  inward: MovingNumber
  outward: MovingNumber
}

interface RingPlace {
  motion: OrbMotion
  ringIndex: number
  ringCount: number
}

interface LevelChange {
  previousLevel: number
  nextLevel: number
}

export const WOVEN_SIZE = 0.7
const RISE_MILLISECONDS = 70
const FALL_MILLISECONDS = 380

export function limitLevel(level: number): number {
  // A microphone that is just starting can send a level that is no number. One
  // of those would stay in the movement for good.
  if (Number.isNaN(level)) {
    return 0
  }

  return keepBetween(level, 0, 1)
}

// Every ring is a circle at 0. The more open, the longer and narrower it gets,
// and because each ring points another way, together they open like a flower.
export function pickOpenness({ state, level }: VoiceMoment): number {
  const voice = limitLevel(level)

  switch (state) {
    case 'idle':
      return 0.11

    case 'listening':
      return 0.16 + voice * 0.21

    case 'thinking':
      return 0.16

    case 'speaking':
      return 0.015 + voice * 0.04
  }
}

export function pickLight({ state, level }: VoiceMoment): number {
  const voice = limitLevel(level)

  switch (state) {
    case 'idle':
      return 0.15

    case 'listening':
      return 0.3 + voice * 0.35

    case 'thinking':
      return 0.35

    case 'speaking':
      return 0.3 + voice * 0.4
  }
}

// A louder voice shows at once, a quieter one sinks slowly.
export function pickLevelMilliseconds({
  previousLevel,
  nextLevel,
}: LevelChange): number {
  if (nextLevel > previousLevel) {
    return RISE_MILLISECONDS
  }

  return FALL_MILLISECONDS
}

export function pickShares(state: VoiceOrbState) {
  switch (state) {
    case 'idle':
    case 'listening':
      return { woven: 1, inward: 0, outward: 0 }

    case 'thinking':
      return { woven: 0, inward: 1, outward: 0 }

    case 'speaking':
      return { woven: 0, inward: 0, outward: 1 }
  }
}

// With an odd number of rings, two full turns of an oval never land on the same
// direction twice, so the weave stays even.
export function pickRingDegrees(ringIndex: number, ringCount: number): number {
  return (ringIndex * 360) / ringCount
}

export function createOrbMotion(start: VoiceMoment): OrbMotion {
  const shares = pickShares(start.state)

  return {
    wovenShare: new Animated.Value(shares.woven),
    inwardShare: new Animated.Value(shares.inward),
    outwardShare: new Animated.Value(shares.outward),
    openness: new Animated.Value(pickOpenness(start)),
    light: new Animated.Value(pickLight(start)),
    inwardTravel: new Animated.Value(0),
    outwardTravel: new Animated.Value(0),
    turn: new Animated.Value(0),
    breath: new Animated.Value(0),
  }
}

export function describeRing({ motion, ringIndex, ringCount }: RingPlace) {
  const headStart = ringIndex / ringCount
  const inwardPath = followPath(motion.inwardTravel, headStart)
  const outwardPath = followPath(motion.outwardTravel, headStart)

  const size = blendArrangements(motion, {
    woven: WOVEN_SIZE,
    inward: inwardPath.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.8, 0.56, 0.08],
    }),
    outward: outwardPath.interpolate({
      inputRange: [0, 1],
      outputRange: [0.34, 0.98],
    }),
  })

  const openness = blendArrangements(motion, {
    woven: motion.openness,
    inward: inwardPath.interpolate({
      inputRange: [0, 1],
      outputRange: [0.02, 0.35],
    }),
    outward: motion.openness,
  })

  // A ring is out of sight at the moment it goes back to its start.
  const opacity = blendArrangements(motion, {
    woven: 1,
    inward: inwardPath.interpolate({
      inputRange: [0, 0.2, 0.8, 1],
      outputRange: [0, 1, 1, 0],
    }),
    outward: outwardPath.interpolate({
      inputRange: [0, 0.12, 0.45, 1],
      outputRange: [0, 1, 0.8, 0],
    }),
  })

  const lengthening = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2],
  })

  const narrowing = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })

  return {
    opacity,
    transform: [
      { rotate: `${pickRingDegrees(ringIndex, ringCount)}deg` },
      { scaleX: Animated.multiply(size, lengthening) },
      { scaleY: Animated.multiply(size, narrowing) },
    ],
  }
}

export function describeBody({ turn, breath, light }: OrbMotion) {
  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const opacity = light.interpolate({
    inputRange: [0.15, 0.3],
    outputRange: [0.55, 1],
    extrapolate: 'clamp',
  })

  return { opacity, transform: [{ rotate }, { scale: describeBreath(breath) }] }
}

export function describeGlow({ light, breath }: OrbMotion) {
  const swelling = light.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.15],
  })

  return {
    opacity: light,
    transform: [{ scale: swelling }, { scale: describeBreath(breath) }],
  }
}

// One soft breath in and out, read from a sine in twelve steps.
function describeBreath(breath: Animated.Value) {
  const moments = Array.from({ length: 13 }, function toMoment(_, step) {
    return step / 12
  })

  const sizes = moments.map(function toSize(moment) {
    return 1 + Math.sin(moment * Math.PI * 2) * 0.018
  })

  return breath.interpolate({ inputRange: moments, outputRange: sizes })
}

// From 0 to 1 and again from 0, each ring a little ahead of the one before.
function followPath(travel: Animated.Value, headStart: number) {
  const distance = Animated.add(travel, headStart)

  return Animated.modulo(distance, 1)
}

function blendArrangements(motion: OrbMotion, arrangements: Arrangements) {
  const woven = Animated.multiply(motion.wovenShare, arrangements.woven)
  const inward = Animated.multiply(motion.inwardShare, arrangements.inward)
  const outward = Animated.multiply(motion.outwardShare, arrangements.outward)
  const wovenAndInward = Animated.add(woven, inward)

  return Animated.add(wovenAndInward, outward)
}
