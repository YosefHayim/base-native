import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { useAnimatedValue } from './use-animated-value'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'

const GLIDE_MILLISECONDS = 480

// The sun or a buoy glides to a far hour, but stays under a finger without any
// delay.
export function useGlidingMinute(minute: number, isDragging: boolean): number {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [glidedMinute, setGlidedMinute] = useState(minute)
  const glide = useAnimatedValue(minute)

  const isAtOnce = isDragging || isMotionReduced

  useEffect(
    function followGlide() {
      const listener = glide.addListener(function showGlide(moment) {
        setGlidedMinute(moment.value)
      })

      return function stopFollowing() {
        glide.removeListener(listener)
      }
    },
    [glide],
  )

  useEffect(
    function moveToMinute() {
      if (isAtOnce) {
        glide.setValue(minute)
        return
      }

      const gliding = Animated.timing(glide, {
        toValue: minute,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [glide, isAtOnce, minute, timeScale],
  )

  if (isAtOnce) {
    return minute
  }

  return glidedMinute
}
