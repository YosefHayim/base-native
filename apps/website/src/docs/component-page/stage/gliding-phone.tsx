import { type ReactNode, useLayoutEffect, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import type { PhonePlace } from './phone-places'

interface GlidingPhoneProps {
  place: PhonePlace
  phoneWidth: number
  slotWidth: number
  // When somebody chose other phones. Any other change, such as a window that
  // gets smaller, moves the phones at once.
  chosenAt: number
  children: ReactNode
}

const GLIDE_MILLISECONDS = 360
const glideCurve = Easing.bezier(0.22, 0.8, 0.24, 1)

// One phone that moves to its place. A phone that left stays alive but hidden,
// so it is as it was when it comes back.
export function GlidingPhone({
  place,
  phoneWidth,
  slotWidth,
  chosenAt,
  children,
}: GlidingPhoneProps) {
  const { isShown, middle } = place

  const [wasShown, setWasShown] = useState(isShown)
  const [isAway, setIsAway] = useState(isShown == false)
  const [moving] = useState(function createMovement() {
    return {
      middle: new Animated.Value(middle),
      phoneWidth: new Animated.Value(phoneWidth),
      opacity: new Animated.Value(Number(isShown)),
    }
  })

  const isMotionReduced = useReducedMotion()

  if (isShown && isAway) {
    setWasShown(true)
    setIsAway(false)
  }

  // Before the drawing is seen, so a phone never stands in an old place first.
  useLayoutEffect(
    function goToPlace() {
      const sinceChoice = Date.now() - chosenAt
      let duration = 0

      if (isMotionReduced == false && sinceChoice < GLIDE_MILLISECONDS) {
        duration = GLIDE_MILLISECONDS
      }

      function glide(part: Animated.Value, toValue: number) {
        return Animated.timing(part, {
          toValue,
          duration,
          easing: glideCurve,
          useNativeDriver: canUseNativeDriver(),
        })
      }

      Animated.parallel([
        glide(moving.middle, middle),
        glide(moving.phoneWidth, phoneWidth),
        glide(moving.opacity, Number(isShown)),
      ]).start(function hideWhenGone({ finished }) {
        if (finished && isShown == false) {
          setIsAway(true)
        }
      })
    },
    [chosenAt, isMotionReduced, isShown, middle, moving, phoneWidth],
  )

  return (
    <Animated.View
      inert={isShown == false}
      style={[
        styles.phone,
        isAway && isShown == false && styles.away,
        {
          width: slotWidth,
          opacity: moving.opacity,
          transform: [
            { translateX: Animated.subtract(moving.middle, slotWidth / 2) },
            { scale: Animated.divide(moving.phoneWidth, phoneWidth) },
          ],
        },
      ]}
      testID="stage-phone"
    >
      {(isShown || wasShown) && children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  phone: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    alignItems: 'center',
    transformOrigin: 'bottom',
    pointerEvents: 'box-none',
  },
  away: {
    display: 'none',
  },
})
