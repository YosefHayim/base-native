import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  Platform,
  type PointerEvent,
  type ViewInstance,
} from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  FLAT,
  type Lean,
  type PhoneAngle,
  readLeanAt,
  readPhoneLean,
  settleRestingAngle,
} from './tilt-card-lean'

// The app passes what the phone's sensor says on to the card, and gives back
// how to stop it.
export type ListenToPhone = (
  tellAngle: (angle: PhoneAngle) => void,
) => () => void

interface Place {
  x: number
  y: number
}

interface CardMovement {
  lean: Lean
  strength: number
}

export function useTilt(listenToPhone: ListenToPhone | undefined) {
  const isMotionReduced = useReducedMotion()
  const frame = useRef<ViewInstance>(null)
  const isTouched = useRef(false)
  const restingAngle = useRef<PhoneAngle | null>(null)
  const [across] = useState(createStillValue)
  const [down] = useState(createStillValue)
  const [strength] = useState(createStillValue)

  function move({ lean, strength: nextStrength }: CardMovement) {
    Animated.parallel([
      springTo(across, lean.across),
      springTo(down, lean.down),
      springTo(strength, nextStrength),
    ]).start()
  }

  function followPlace(place: Place) {
    if (isMotionReduced) {
      return
    }

    isTouched.current = true

    // The page may have scrolled since the last time.
    frame.current?.measureInWindow(
      function leanToPlace(left, top, width, height) {
        if (isTouched.current) {
          const lean = readLeanAt(place, { left, top, width, height })

          move({ lean, strength: 1 })
        }
      },
    )
  }

  function lieFlat() {
    isTouched.current = false
    move({ lean: FLAT, strength: 0 })
  }

  function followPointer({ nativeEvent }: PointerEvent) {
    followPlace({ x: nativeEvent.clientX, y: nativeEvent.clientY })
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    followPlace({ x: nativeEvent.pageX, y: nativeEvent.pageY })
  }

  const followPhone = useEffectEvent(function followPhone(angle: PhoneAngle) {
    const lastRest = restingAngle.current ?? angle

    restingAngle.current = settleRestingAngle({ angle, restingAngle: lastRest })

    // The finger is stronger than the sensor.
    if (isTouched.current) {
      return
    }

    const lean = readPhoneLean({ angle, restingAngle: lastRest })
    const amount = Math.hypot(lean.across, lean.down)

    move({ lean, strength: Math.min(amount, 1) })
  })

  useEffect(
    function followSensor() {
      if (listenToPhone == null || isMotionReduced) {
        return
      }

      return listenToPhone(function takeAngle(angle) {
        followPhone(angle)
      })
    },
    [isMotionReduced, listenToPhone],
  )

  return { frame, across, down, strength, touches: pickTouches() }

  // A browser tells about the mouse and the finger in the same way. When the
  // page scrolls under a finger, both let go.
  function pickTouches() {
    if (Platform.OS == 'web') {
      return {
        onPointerDown: followPointer,
        onPointerMove: followPointer,
        onPointerLeave: lieFlat,
        onPointerCancel: lieFlat,
      }
    }

    return {
      onTouchStart: followFinger,
      onTouchMove: followFinger,
      onTouchEnd: lieFlat,
      onTouchCancel: lieFlat,
    }
  }
}

function createStillValue() {
  return new Animated.Value(0)
}

// Heavy enough to feel like a card, and it swings a little when let go.
function springTo(value: Animated.Value, toValue: number) {
  return Animated.spring(value, {
    toValue,
    stiffness: 190,
    damping: 19,
    mass: 1,
    isInteraction: false,
    useNativeDriver: canUseNativeDriver(),
  })
}
