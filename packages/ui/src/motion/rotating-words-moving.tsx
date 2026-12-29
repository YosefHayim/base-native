import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { GLIDE, type WordLook, type WordMoveProps } from './rotating-words-move'

export function WordMove({
  children,
  from,
  to,
  milliseconds,
  delay = 0,
  style,
}: WordMoveProps) {
  const timeScale = useTimeScale()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  useEffect(
    function moveOnce() {
      const [startX, startY, endX, endY] = GLIDE

      const moving = Animated.timing(progress, {
        toValue: 1,
        delay: delay * timeScale,
        duration: milliseconds * timeScale,
        easing: Easing.bezier(startX, startY, endX, endY),
        isInteraction: false,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [delay, milliseconds, progress, timeScale],
  )

  function follow(readAmount: (look: WordLook) => number) {
    return progress.interpolate({
      inputRange: [0, 1],
      outputRange: [readAmount(from), readAmount(to)],
    })
  }

  const look = {
    opacity: follow(function readOpacity({ opacity }) {
      return opacity
    }),
    transform: [
      {
        translateX: follow(function readShift({ shift }) {
          return shift
        }),
      },
      {
        translateY: follow(function readDrop({ drop }) {
          return drop
        }),
      },
    ],
  }

  return <Animated.View style={[style, look]}>{children}</Animated.View>
}
