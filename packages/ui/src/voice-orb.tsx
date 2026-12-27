import { memo, useEffect, useId, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'

import { canUseNativeDriver } from './native-driver'
import { useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import {
  DRAWING_SIDES,
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
  type VoiceOrbSize,
} from './voice-drawing'
import {
  createOrbMotion,
  describeBody,
  describeGlow,
  describeRing,
  type OrbMotion,
  pickLevelMilliseconds,
  pickLight,
  pickOpenness,
  pickShares,
  type VoiceOrbState,
} from './voice-orb-motion'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

interface OrbDrawingProps {
  motion: OrbMotion
  size: VoiceOrbSize
}

interface OrbRingProps {
  motion: OrbMotion
  ringIndex: number
  size: VoiceOrbSize
}

interface OrbMoment {
  state: VoiceOrbState
  level: number
}

interface ValueMove {
  toValue: number
  milliseconds: number
}

export function VoiceOrb(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={MovingOrb} />
}

function MovingOrb({ state, level, size }: DrawingProps) {
  const motion = useOrbMotion({ state, level })

  return <OrbDrawing key={size} motion={motion} size={size} />
}

function useOrbMotion({ state, level }: OrbMoment) {
  const isMotionReduced = useReducedMotion()
  const lastMoment = useRef({ state, level })
  const [motion] = useState(function createMotion() {
    return createOrbMotion({ state, level })
  })

  useEffect(
    function arrangeRings() {
      const milliseconds = pickMotionMilliseconds(
        isMotionReduced,
        ARRANGE_MILLISECONDS,
      )
      const shares = pickShares(state)

      // Started together with one curve, so the shares always add up to 1.
      Animated.parallel([
        describeMove(motion.wovenShare, {
          toValue: shares.woven,
          milliseconds,
        }),
        describeMove(motion.inwardShare, {
          toValue: shares.inward,
          milliseconds,
        }),
        describeMove(motion.outwardShare, {
          toValue: shares.outward,
          milliseconds,
        }),
      ]).start()
    },
    [isMotionReduced, motion, state],
  )

  useEffect(
    function followVoice() {
      const isNewState = lastMoment.current.state != state
      let milliseconds = pickLevelMilliseconds({
        previousLevel: lastMoment.current.level,
        nextLevel: level,
      })

      if (isNewState) {
        milliseconds = ARRANGE_MILLISECONDS
      }

      lastMoment.current = { state, level }

      describeMove(motion.light, {
        toValue: pickLight({ state, level }),
        milliseconds,
      }).start()

      // With less motion the voice changes the light, and the shape stands still.
      if (isMotionReduced) {
        motion.openness.setValue(pickOpenness({ state, level: STILL_LEVEL }))
        return
      }

      describeMove(motion.openness, {
        toValue: pickOpenness({ state, level }),
        milliseconds,
      }).start()
    },
    [isMotionReduced, level, motion, state],
  )

  useEffect(
    function keepTurning() {
      if (isMotionReduced) {
        return
      }

      const stopTurning = startLoop(motion.turn, TURN_MILLISECONDS)
      const stopBreathing = startLoop(motion.breath, BREATH_MILLISECONDS)

      return function standStill() {
        stopTurning()
        stopBreathing()
      }
    },
    [isMotionReduced, motion],
  )

  useEffect(
    function moveRings() {
      if (isMotionReduced) {
        return
      }

      if (state == 'thinking') {
        return startLoop(motion.inwardTravel, INWARD_MILLISECONDS)
      }

      if (state == 'speaking') {
        return startLoop(motion.outwardTravel, OUTWARD_MILLISECONDS)
      }

      return undefined
    },
    [isMotionReduced, motion, state],
  )

  return motion
}

// Drawn once for each size. A new level only moves it, so nothing is drawn again.
const OrbDrawing = memo(function OrbDrawing({ motion, size }: OrbDrawingProps) {
  const ringIndexes = Array.from(
    { length: RING_COUNTS[size] },
    function toRingIndex(_, ringIndex) {
      return ringIndex
    },
  )

  return (
    <>
      <Animated.View style={[looks.layer, describeGlow(motion)]}>
        <OrbGlow />
      </Animated.View>

      <Animated.View style={[looks.layer, describeBody(motion)]}>
        {ringIndexes.map(function drawRing(ringIndex) {
          return (
            <OrbRing
              key={ringIndex}
              motion={motion}
              ringIndex={ringIndex}
              size={size}
            />
          )
        })}
      </Animated.View>
    </>
  )
})

function OrbGlow() {
  const theme = useTheme()
  const reactId = useId()
  const paintId = `voice-orb-${reactId.replaceAll(':', '')}`

  return (
    <Svg aria-hidden height="100%" viewBox="0 0 100 100" width="100%">
      <Defs>
        <RadialGradient cx="50%" cy="50%" id={paintId} r="50%">
          <Stop offset="0" stopColor={theme.primaryInk} stopOpacity={1} />
          <Stop offset="0.5" stopColor={theme.primaryInk} stopOpacity={0.35} />
          <Stop offset="1" stopColor={theme.primaryInk} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} fill={`url(#${paintId})`} r={36} />
    </Svg>
  )
}

function OrbRing({ motion, ringIndex, size }: OrbRingProps) {
  const theme = useTheme()
  const ringCount = RING_COUNTS[size]
  const lineWidth = LINE_WIDTHS[size]
  const side = DRAWING_SIDES[size]
  const [ringMotion] = useState(function createRingMotion() {
    return describeRing({ motion, ringIndex, ringCount })
  })

  return (
    <Animated.View style={[looks.layer, ringMotion]}>
      <Svg aria-hidden height={side} width={side}>
        <Circle
          cx={side / 2}
          cy={side / 2}
          fill={theme.primaryInk}
          fillOpacity={0.018}
          r={side / 2 - lineWidth}
          stroke={theme.primaryInk}
          strokeOpacity={0.9}
          strokeWidth={lineWidth}
        />
      </Svg>
    </Animated.View>
  )
}

const RING_COUNTS = { sm: 11, md: 15, lg: 19 }
const LINE_WIDTHS = { sm: 0.9, md: 1.05, lg: 1.3 }
const STILL_LEVEL = 0.4
const ARRANGE_MILLISECONDS = 700
const TURN_MILLISECONDS = 60_000
const BREATH_MILLISECONDS = 5600
const INWARD_MILLISECONDS = 9000
const OUTWARD_MILLISECONDS = 5200

function describeMove(
  movingValue: Animated.Value,
  { toValue, milliseconds }: ValueMove,
) {
  return Animated.timing(movingValue, {
    toValue,
    duration: milliseconds,
    easing: Easing.out(Easing.quad),
    useNativeDriver: canUseNativeDriver(),
  })
}

function startLoop(movingValue: Animated.Value, milliseconds: number) {
  const loop = Animated.loop(
    Animated.timing(movingValue, {
      toValue: 1,
      duration: milliseconds,
      easing: Easing.linear,
      useNativeDriver: canUseNativeDriver(),
    }),
  )

  loop.start()

  return function stopLoop() {
    loop.stop()
  }
}

const looks = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
