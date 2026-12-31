// How the strip of a radio tuner runs on by itself to where it comes to rest.
import { Animated, Easing } from 'react-native'

import { LINE_GAP } from './radio-tuner-window'

interface StripRun {
  strip: Animated.Value
  target: number
  step: number
  timeScale: number
  whenThere?: () => void
}

const LONGEST_RUN = 1100

// The farther it runs, the longer it takes.
export function runStrip({
  strip,
  target,
  step,
  timeScale,
  whenThere,
}: StripRun) {
  strip.stopAnimation(function runFrom(stoppedAt) {
    const farPixels = (Math.abs(target - stoppedAt) / step) * LINE_GAP
    const milliseconds = Math.min(360 + farPixels, LONGEST_RUN)

    const running = Animated.timing(strip, {
      toValue: target,
      duration: milliseconds * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    running.start(function finishRun({ finished }) {
      if (finished) {
        whenThere?.()
      }
    })
  })
}
