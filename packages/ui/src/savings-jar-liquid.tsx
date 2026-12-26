import { useEffect, useId, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import { canUseNativeDriver } from './native-driver'
import {
  DROP_START_Y,
  FLOOR_Y,
  findFallMilliseconds,
  findLandingY,
  findSurfaceY,
  SHEET_WIDTH,
} from './savings-jar-level'
import { useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

interface JarLiquidProps {
  liquid: LiquidMotion
}

interface WaveProps extends JarLiquidProps {
  place: 'back' | 'front'
}

type LiquidMotion = ReturnType<typeof createLiquidMotion>

// The light on the water is white in every theme.
const SURFACE_LIGHT = '#ffffff'

const INSIDE_LEFT = 34
const INSIDE_WIDTH = SHEET_WIDTH - INSIDE_LEFT * 2
const INSIDE_CORNER = 24
const DEEPEST = 200
const WAVE_ROOM = 14
const WAVE_COUNT = 4
const DROP_WIDTH = 14
const DROP_HEIGHT = 22
const DRIFT_MILLISECONDS = 9000
const NEARLY_EMPTY = 0.02

// One period of a wave moves by in one round, so the loop has no seam.
const WAVES = {
  back: { period: 160, height: 5, direction: 1, tiltShare: -0.6 },
  front: { period: 220, height: 4, direction: -1, tiltShare: 1 },
}

const DROP_SHAPE =
  'M7 1 C8.4 7 13 10.4 13 15 A6 6 0 0 1 1 15 C1 10.4 5.6 7 7 1 Z'

export function useLiquidMotion(filledShare: number) {
  const isMotionReduced = useReducedMotion()
  const [liquid] = useState(function createMotion() {
    return createLiquidMotion(filledShare)
  })
  const latestShare = useRef(filledShare)
  const isDropFalling = useRef(false)

  useEffect(
    function moveLiquid() {
      const shareBefore = latestShare.current
      const isPouring = filledShare > shareBefore

      latestShare.current = filledShare

      if (isMotionReduced) {
        liquid.level.setValue(filledShare)
        return
      }

      if (isPouring == false) {
        settleLevel(liquid, filledShare)
        return
      }

      if (isDropFalling.current) {
        return
      }

      isDropFalling.current = true

      // More may have been added while the drop fell.
      dropInto(liquid, shareBefore, function land() {
        isDropFalling.current = false
        settleLevel(liquid, latestShare.current)
        slosh(liquid)
      })
    },
    [filledShare, isMotionReduced, liquid],
  )

  useEffect(
    function driftWaves() {
      liquid.drift.setValue(0)

      if (isMotionReduced) {
        return
      }

      const drifting = Animated.loop(
        Animated.timing(liquid.drift, {
          toValue: 1,
          duration: DRIFT_MILLISECONDS,
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      drifting.start()

      return function stopDrifting() {
        drifting.stop()
      }
    },
    [isMotionReduced, liquid],
  )

  return liquid
}

function createLiquidMotion(filledShare: number) {
  return {
    level: new Animated.Value(filledShare),
    dropY: new Animated.Value(DROP_START_Y),
    tilt: new Animated.Value(0),
    swell: new Animated.Value(0),
    drift: new Animated.Value(0),
  }
}

function settleLevel(liquid: LiquidMotion, filledShare: number) {
  Animated.spring(liquid.level, {
    toValue: filledShare,
    stiffness: 46,
    damping: 9,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  }).start()
}

function dropInto(
  liquid: LiquidMotion,
  filledShare: number,
  onLand: () => void,
) {
  const landingY = findLandingY(filledShare)

  Animated.timing(liquid.dropY, {
    toValue: landingY,
    duration: findFallMilliseconds(landingY),
    easing: Easing.in(Easing.quad),
    useNativeDriver: canUseNativeDriver(),
  }).start(function finishFall() {
    liquid.dropY.setValue(DROP_START_Y)
    onLand()
  })
}

function slosh(liquid: LiquidMotion) {
  Animated.spring(liquid.tilt, {
    toValue: 0,
    velocity: 34,
    stiffness: 52,
    damping: 2.2,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  }).start()

  Animated.spring(liquid.swell, {
    toValue: 0,
    velocity: 9,
    stiffness: 20,
    damping: 4,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  }).start()
}

export function JarLiquid({ liquid }: JarLiquidProps) {
  return (
    <View style={looks.inside}>
      <Wave liquid={liquid} place="back" />
      <Drop liquid={liquid} />
      <Wave liquid={liquid} place="front" />
    </View>
  )
}

// The water line is the middle of this view, so it tilts and swells around it.
function Wave({ liquid, place }: WaveProps) {
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const depthId = `${useId()}-depth`
  const { period, height, direction, tiltShare } = WAVES[place]
  const waveHeight = Number(isMotionReduced == false) * height
  const surface = drawSurface(period, waveHeight)
  const width = period * WAVE_COUNT

  const floating = {
    transform: [
      { translateY: followLevel(liquid.level) },
      {
        rotate: liquid.tilt.interpolate({
          inputRange: [-1, 1],
          outputRange: [`${-tiltShare}deg`, `${tiltShare}deg`],
        }),
      },
      { scaleY: Animated.add(liquid.swell, 1) },
    ],
  }

  const drifting = {
    start: (INSIDE_WIDTH - width) / 2,
    transform: [
      {
        translateX: liquid.drift.interpolate({
          inputRange: [0, 1],
          outputRange: [0, direction * period],
        }),
      },
    ],
  }

  return (
    <Animated.View style={[looks.floating, floating]}>
      <Animated.View style={[looks.drifting, drifting]}>
        <Svg height={DEEPEST + WAVE_ROOM} width={width}>
          <Defs>
            <LinearGradient id={depthId} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={theme.primary} stopOpacity={0.8} />
              <Stop offset="0.6" stopColor={theme.primary} stopOpacity={1} />
            </LinearGradient>
          </Defs>

          {place == 'back' && (
            <Path
              d={`${surface} V${DEEPEST + WAVE_ROOM} H0 Z`}
              fill={theme.primary}
              fillOpacity={0.38}
            />
          )}

          {place == 'front' && (
            <>
              <Path
                d={`${surface} V${DEEPEST + WAVE_ROOM} H0 Z`}
                fill={`url(#${depthId})`}
              />
              <Path
                d={surface}
                fill="none"
                stroke={SURFACE_LIGHT}
                strokeOpacity={0.6}
                strokeWidth={2}
              />
            </>
          )}
        </Svg>
      </Animated.View>
    </Animated.View>
  )
}

function Drop({ liquid }: JarLiquidProps) {
  const theme = useTheme()

  const falling = {
    transform: [
      { translateY: liquid.dropY },
      {
        scale: liquid.dropY.interpolate({
          inputRange: [DROP_START_Y, DROP_START_Y + 14],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  return (
    <Animated.View style={[looks.drop, falling]}>
      <Svg height={DROP_HEIGHT} width={DROP_WIDTH}>
        <Path d={DROP_SHAPE} fill={theme.primary} />
        <Path
          d="M4 14 A3.4 3.4 0 0 0 5.4 18"
          fill="none"
          stroke={SURFACE_LIGHT}
          strokeLinecap="round"
          strokeOpacity={0.7}
          strokeWidth={1.5}
        />
      </Svg>
    </Animated.View>
  )
}

function followLevel(level: Animated.Value) {
  return level.interpolate({
    inputRange: [0, NEARLY_EMPTY, 1],
    outputRange: [findSurfaceY(0), findSurfaceY(NEARLY_EMPTY), findSurfaceY(1)],
  })
}

// Each curve is half a wave: one up, and the next one mirrored by "t".
function drawSurface(period: number, waveHeight: number): string {
  const halfWave = period / 2
  const firstCrest = `q${halfWave / 2} ${-waveHeight * 2} ${halfWave} 0`
  const otherHalves = `t${halfWave} 0 `.repeat(WAVE_COUNT * 2 - 1)

  return `M0 ${WAVE_ROOM} ${firstCrest} ${otherHalves}`
}

const looks = StyleSheet.create({
  inside: {
    position: 'absolute',
    top: DROP_START_Y,
    start: INSIDE_LEFT,
    width: INSIDE_WIDTH,
    height: FLOOR_Y - DROP_START_Y,
    overflow: 'hidden',
    borderBottomStartRadius: INSIDE_CORNER,
    borderBottomEndRadius: INSIDE_CORNER,
  },
  floating: {
    position: 'absolute',
    top: -DEEPEST - DROP_START_Y,
    start: 0,
    width: INSIDE_WIDTH,
    height: DEEPEST * 2,
  },
  drifting: {
    position: 'absolute',
    top: DEEPEST - WAVE_ROOM,
  },
  drop: {
    position: 'absolute',
    top: -DROP_START_Y,
    start: (INSIDE_WIDTH - DROP_WIDTH) / 2,
  },
})
