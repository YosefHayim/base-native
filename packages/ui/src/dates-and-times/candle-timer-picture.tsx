import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  BASE_Y,
  CandleBody,
  CandleFlame,
  CandleHalo,
  CandleSmoke,
  type CandleVariant,
  CENTER_X,
  FLAME_HEIGHT,
  FLAME_WIDTH,
  findWaxTop,
  GROUND_HEIGHT,
  GROUND_WIDTH,
  GroundLight,
  HALO_SIZE,
  SMOKE_HEIGHT,
  WaxGlow,
  WICK_HEIGHT,
} from './candle-timer-drawing'

interface CandlePictureProps {
  isBurning: boolean
  isBurnedDown: boolean
  isPressed: boolean
  shareLeft: number
  markShares: readonly number[]
  scale: number
  variant: CandleVariant
}

interface FlameLife {
  isBurning: boolean
  isBurnedDown: boolean
  isPressed: boolean
}

type FlameMotion = ReturnType<typeof createFlameMotion>

export function CandlePicture({
  isBurning,
  isBurnedDown,
  isPressed,
  shareLeft,
  markShares,
  scale,
  variant,
}: CandlePictureProps) {
  const motion = useFlameMotion({ isBurning, isBurnedDown, isPressed })
  const wickTip = (findWaxTop(shareLeft) - WICK_HEIGHT) * scale
  const center = CENTER_X * scale

  const haloPlace = {
    width: HALO_SIZE * scale,
    height: HALO_SIZE * scale,
    top: wickTip - (HALO_SIZE / 2 + 28) * scale,
    start: center - (HALO_SIZE / 2) * scale,
  }

  const groundPlace = {
    width: GROUND_WIDTH * scale,
    height: GROUND_HEIGHT * scale,
    top: (BASE_Y + 10 - GROUND_HEIGHT / 2) * scale,
    start: center - (GROUND_WIDTH / 2) * scale,
  }

  const flamePlace = {
    width: FLAME_WIDTH * scale,
    height: FLAME_HEIGHT * scale,
    top: wickTip - (FLAME_HEIGHT - 7) * scale,
    start: center - (FLAME_WIDTH / 2 - 1) * scale,
  }

  const smokePlace = {
    width: FLAME_WIDTH * scale,
    height: SMOKE_HEIGHT * scale,
    top: wickTip - SMOKE_HEIGHT * scale,
    start: center - (FLAME_WIDTH / 2 - 1) * scale,
  }

  const light = describeLight(motion)

  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.layer, haloPlace, light]}>
        <CandleHalo />
      </Animated.View>

      <Animated.View style={[styles.layer, groundPlace, light]}>
        <GroundLight />
      </Animated.View>

      <View style={StyleSheet.absoluteFill}>
        <CandleBody
          markShares={markShares}
          shareLeft={shareLeft}
          variant={variant}
        />
      </View>

      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: motion.fire }]}
      >
        <WaxGlow shareLeft={shareLeft} />
      </Animated.View>

      <Animated.View style={[styles.layer, smokePlace, describeSmoke(motion)]}>
        <CandleSmoke />
      </Animated.View>

      <Animated.View style={[styles.layer, flamePlace, describeFlame(motion)]}>
        <View style={StyleSheet.absoluteFill}>
          <CandleFlame part="body" />
        </View>
        <Animated.View style={[styles.flameHeart, describeHeart(motion)]}>
          <CandleFlame part="heart" />
        </Animated.View>
      </Animated.View>
    </View>
  )
}

function useFlameMotion({ isBurning, isBurnedDown, isPressed }: FlameLife) {
  const isMotionReduced = useReducedMotion()
  const wasBurning = useRef(isBurning)
  const [motion] = useState(function createMotion() {
    return createFlameMotion(isBurning)
  })

  useEffect(
    function lightOrPutOut() {
      const isChanged = wasBurning.current != isBurning

      wasBurning.current = isBurning

      if (isMotionReduced || isChanged == false) {
        motion.fire.setValue(Number(isBurning))
        motion.smoke.setValue(0)
        return
      }

      if (isBurning) {
        lightFlame(motion)
        return
      }

      putOutFlame(motion, isBurnedDown)
    },
    [isBurnedDown, isBurning, isMotionReduced, motion],
  )

  useEffect(
    function leanFromFinger() {
      if (isMotionReduced || isBurning == false) {
        return
      }

      Animated.spring(motion.lean, {
        toValue: Number(isPressed) * PRESSED_LEAN,
        speed: 22,
        bounciness: 9,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isBurning, isMotionReduced, isPressed, motion],
  )

  useEffect(
    function keepFlameAlive() {
      if (isMotionReduced || isBurning == false) {
        return
      }

      const swaying = repeat(motion.sway, SWAY_MILLISECONDS)
      const breathing = repeat(motion.breath, BREATH_MILLISECONDS)

      swaying.start()
      breathing.start()

      return function stopMoving() {
        swaying.stop()
        breathing.stop()
      }
    },
    [isBurning, isMotionReduced, motion],
  )

  return motion
}

function createFlameMotion(isBurning: boolean) {
  return {
    fire: new Animated.Value(Number(isBurning)),
    lean: new Animated.Value(0),
    smoke: new Animated.Value(0),
    sway: new Animated.Value(0),
    breath: new Animated.Value(0),
  }
}

function lightFlame({ fire, lean, smoke }: FlameMotion) {
  lean.setValue(0)

  Animated.parallel([
    Animated.timing(fire, {
      toValue: 1,
      duration: 620,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: canUseNativeDriver(),
    }),
    Animated.timing(smoke, {
      toValue: 0,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    }),
  ]).start()
}

// Blown out, the flame bends first. At its end it only sinks.
function putOutFlame({ fire, lean, smoke }: FlameMotion, isAtItsEnd: boolean) {
  const bend = Animated.timing(lean, {
    toValue: Number(isAtItsEnd == false),
    duration: 190,
    easing: Easing.out(Easing.quad),
    useNativeDriver: canUseNativeDriver(),
  })

  const die = Animated.timing(fire, {
    toValue: 0,
    duration: pickDyingMilliseconds(isAtItsEnd),
    easing: Easing.in(Easing.quad),
    useNativeDriver: canUseNativeDriver(),
  })

  const rise = Animated.timing(smoke, {
    toValue: 1,
    duration: SMOKE_MILLISECONDS,
    easing: Easing.out(Easing.quad),
    useNativeDriver: canUseNativeDriver(),
  })

  smoke.setValue(0)

  Animated.parallel([bend, Animated.sequence([die, rise])]).start()
}

function pickDyingMilliseconds(isAtItsEnd: boolean): number {
  if (isAtItsEnd) {
    return 900
  }

  return 300
}

function repeat(movement: Animated.Value, milliseconds: number) {
  movement.setValue(0)

  return Animated.loop(
    Animated.timing(movement, {
      toValue: 1,
      duration: milliseconds,
      easing: Easing.linear,
      useNativeDriver: canUseNativeDriver(),
    }),
  )
}

const PRESSED_LEAN = 0.32
const SMOKE_MILLISECONDS = 3200

// Two uneven lengths that rarely meet, so the flame never seems to repeat.
const SWAY_MILLISECONDS = 7300
const BREATH_MILLISECONDS = 4700

const SWAY_STEPS = [0, 0.13, 0.22, 0.38, 0.47, 0.61, 0.74, 0.86, 1]
const BREATH_STEPS = [0, 0.16, 0.27, 0.45, 0.58, 0.79, 1]

function describeFlame({ fire, lean, sway, breath }: FlameMotion) {
  const swayTurn = sway.interpolate({
    inputRange: SWAY_STEPS,
    outputRange: [
      '0deg',
      '1.6deg',
      '0.4deg',
      '-1.9deg',
      '-0.6deg',
      '1.1deg',
      '2.2deg',
      '-1deg',
      '0deg',
    ],
  })

  const leanTurn = lean.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '52deg'],
  })

  const stretch = breath.interpolate({
    inputRange: BREATH_STEPS,
    outputRange: [1, 1.045, 0.985, 1.03, 0.95, 1.02, 1],
  })

  const opacity = fire.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0, 1, 1],
    extrapolate: 'clamp',
  })

  return {
    opacity,
    transform: [
      { rotate: leanTurn },
      { rotate: swayTurn },
      { scaleX: fire },
      { scaleY: Animated.multiply(fire, stretch) },
    ],
  }
}

function describeHeart({ breath, sway }: FlameMotion) {
  const stretch = breath.interpolate({
    inputRange: BREATH_STEPS,
    outputRange: [1, 0.96, 1.05, 0.98, 1.06, 0.97, 1],
  })

  const drift = sway.interpolate({
    inputRange: SWAY_STEPS,
    outputRange: [0, -0.4, 0.3, 0.5, -0.2, -0.5, 0.2, 0.4, 0],
  })

  return { transform: [{ translateX: drift }, { scaleY: stretch }] }
}

function describeLight({ fire, breath }: FlameMotion) {
  const strength = breath.interpolate({
    inputRange: BREATH_STEPS,
    outputRange: [0.94, 1, 0.92, 0.98, 0.88, 0.97, 0.94],
  })

  // Light goes faster than the flame, so none is left where no flame stands.
  const reach = Animated.multiply(fire, fire)

  return { opacity: Animated.multiply(reach, strength) }
}

function describeSmoke({ smoke }: FlameMotion) {
  const opacity = smoke.interpolate({
    inputRange: [0, 0.12, 0.5, 1],
    outputRange: [0, 0.85, 0.5, 0],
  })

  const rise = smoke.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [2, 0, -18],
  })

  const widen = smoke.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1.5],
  })

  const lengthen = smoke.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.25, 0.95, 1.1],
  })

  return {
    opacity,
    transform: [{ translateY: rise }, { scaleX: widen }, { scaleY: lengthen }],
  }
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    transformOrigin: '50% 100%',
  },
  flameHeart: {
    ...StyleSheet.absoluteFill,
    transformOrigin: '50% 95%',
  },
})
