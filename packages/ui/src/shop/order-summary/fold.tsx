import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'

interface OrderSummaryFoldProps {
  isOpen: boolean
  children: ReactNode
}

// Folded content stays alive, so a coupon field in it keeps its coupon. It is
// not displayed, so no finger, key or screen reader gets to it.
export function OrderSummaryFold({ isOpen, children }: OrderSummaryFoldProps) {
  const timeScale = useTimeScale()
  // How it was when it last stood still, or null after a movement was cut off.
  const [restingOpen, setRestingOpen] = useState<boolean | null>(isOpen)
  const [contentHeight, setContentHeight] = useState(0)
  const openness = useAnimatedValue(Number(isOpen))

  const isMoving = restingOpen != isOpen

  useEffect(
    function moveFold() {
      const moving = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: FOLD_MILLISECONDS * timeScale,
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
    [isOpen, openness, timeScale],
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
        isMoving && styles.moving,
        isMoving && { height },
        isAway && styles.away,
      ]}
    >
      <View onLayout={measureContent}>{children}</View>
    </Animated.View>
  )
}

const FOLD_MILLISECONDS = 200

const styles = StyleSheet.create({
  moving: {
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  away: {
    display: 'none',
  },
})
