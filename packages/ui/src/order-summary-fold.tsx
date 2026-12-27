import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'

import { glideEase } from './use-glide'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface OrderSummaryFoldProps {
  isOpen: boolean
  children: ReactNode
}

// Folded content stays alive, so a coupon field in it keeps its coupon. It is
// not displayed, so no finger, key or screen reader gets to it.
export function OrderSummaryFold({ isOpen, children }: OrderSummaryFoldProps) {
  const isMotionReduced = useReducedMotion()
  // How it was when it last stood still, or null after a movement was cut off.
  const [restingOpen, setRestingOpen] = useState<boolean | null>(isOpen)
  const [contentHeight, setContentHeight] = useState(0)
  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(isOpen))
  })

  const isMoving = restingOpen != isOpen

  useEffect(
    function moveFold() {
      const moving = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: pickMotionMilliseconds(isMotionReduced, FOLD_MILLISECONDS),
        easing: glideEase,
        useNativeDriver: false,
      })

      moving.start(function rest({ finished }) {
        if (finished) {
          setRestingOpen(isOpen)
          return
        }

        setRestingOpen(null)
      })
    },
    [isMotionReduced, isOpen, openness],
  )

  function measureContent(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout

    // Folded away it measures zero, which is not its height.
    if (height > 0) {
      setContentHeight(height)
    }
  }

  const height = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0, contentHeight],
  })
  const isAway = isOpen == false && isMoving == false

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      style={[
        // Always there: a value that no style uses stops moving.
        { opacity: openness },
        isMoving && looks.moving,
        isMoving && { height },
        isAway && looks.away,
      ]}
    >
      <View onLayout={measureContent}>{children}</View>
    </Animated.View>
  )
}

const FOLD_MILLISECONDS = 200

const looks = StyleSheet.create({
  moving: {
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  away: {
    display: 'none',
  },
})
