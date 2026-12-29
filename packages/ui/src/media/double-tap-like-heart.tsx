import { useEffect, useEffectEvent, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { canUseNativeDriver } from '../device/native-driver'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { FLIGHT_STOPS, type Place, planFlight } from './double-tap-like-taps'

export interface TappedHeart {
  id: number
  from: Place
  lean: number
  // Without a goal it rises from the finger and fades.
  goal: Place | null
}

interface FlyingHeartProps {
  heart: TappedHeart
  side: number
  color: string
  onLanded: () => void
  onGone: (heartId: number) => void
}

interface HeartPictureProps {
  side: number
  color: string
}

export function FlyingHeart({
  heart,
  side,
  color,
  onLanded,
  onGone,
}: FlyingHeartProps) {
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()
  const [pop] = useState(function createPop() {
    return new Animated.Value(0)
  })
  const [flight] = useState(function createFlight() {
    return new Animated.Value(0)
  })

  const { id, from, goal, lean } = heart
  const tellLanded = useEffectEvent(onLanded)
  const tellGone = useEffectEvent(onGone)

  useEffect(
    function popAndFly() {
      const popping = Animated.spring(pop, {
        toValue: 1,
        damping: 11,
        mass: 0.7,
        stiffness: 320,
        useNativeDriver: canUseNativeDriver(),
      })

      const flying = Animated.timing(flight, {
        toValue: 1,
        delay: REST_MILLISECONDS * fadeScale,
        duration: FLIGHT_MILLISECONDS * fadeScale,
        easing: Easing.in(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      popping.start()
      flying.start(function land({ finished }) {
        if (finished) {
          tellLanded()
          tellGone(id)
        }
      })

      return function stopHeart() {
        popping.stop()
        flying.stop()
      }
    },
    [fadeScale, pop, flight, id],
  )

  const place = { left: from.x - side / 2, top: from.y - side / 2 }

  if (isMotionReduced) {
    return (
      <Animated.View
        style={[looks.heart, place, { opacity: fadeAtTheEnd(flight) }]}
      >
        <HeartPicture color={color} side={side} />
      </Animated.View>
    )
  }

  return (
    <Animated.View
      style={[
        looks.heart,
        place,
        { opacity: pickOpacity(flight, goal) },
        { transform: listFlightMoves(flight, from, goal) },
      ]}
    >
      <Animated.View
        style={{ transform: [{ scale: pop }, { rotate: `${lean}deg` }] }}
      >
        <HeartPicture color={color} side={side} />
      </Animated.View>
    </Animated.View>
  )
}

export function HeartPicture({ side, color }: HeartPictureProps) {
  return (
    <Svg height={side} viewBox="2 2.6 20 20" width={side}>
      <Defs>
        <LinearGradient id="tapped-heart-light" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
          <Stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.16" />
        </LinearGradient>
      </Defs>
      <Path d={HEART_OUTLINE} fill="#000000" opacity={0.16} y={0.6} />
      <Path
        d={HEART_OUTLINE}
        fill={color}
        stroke="#ffffff"
        strokeLinejoin="round"
        strokeWidth={0.7}
      />
      <Path d={HEART_OUTLINE} fill="url(#tapped-heart-light)" />
    </Svg>
  )
}

function listFlightMoves(
  flight: Animated.Value,
  from: Place,
  goal: Place | null,
) {
  const end = goal ?? { x: from.x, y: from.y - RISE_DISTANCE }
  const { across, down } = planFlight(from, end)
  let endScale = RISEN_SCALE

  if (goal != null) {
    endScale = LANDED_SCALE
  }

  return [
    {
      translateX: flight.interpolate({
        inputRange: FLIGHT_STOPS,
        outputRange: across,
      }),
    },
    {
      translateY: flight.interpolate({
        inputRange: FLIGHT_STOPS,
        outputRange: down,
      }),
    },
    {
      scale: flight.interpolate({
        inputRange: [0, 1],
        outputRange: [1, endScale],
      }),
    },
  ]
}

// On its way to the button the heart stays solid, it becomes the filled one.
function pickOpacity(flight: Animated.Value, goal: Place | null) {
  if (goal == null) {
    return fadeAtTheEnd(flight)
  }

  return 1
}

function fadeAtTheEnd(flight: Animated.Value) {
  return flight.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [1, 1, 0],
  })
}

// A heart is red in every design.
export const HEART_RED = '#e5484d'

const HEART_OUTLINE =
  'M12 20c-5-3.7-8-6.8-8-10.4a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3c0 3.6-3 6.7-8 10.4z'
const REST_MILLISECONDS = 380
const FLIGHT_MILLISECONDS = 440
const RISE_DISTANCE = 96
const RISEN_SCALE = 0.8
const LANDED_SCALE = 0.24

const looks = StyleSheet.create({
  heart: {
    position: 'absolute',
    pointerEvents: 'none',
  },
})
