import { useEffect } from 'react'
import { Animated } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import type { SwitchPlaces } from './places'

// The thumb of the classic switch slides by the clock, without a spring.
// `onShare` runs from 0, off, to 1, on.
export function useThumbSlide(isOn: boolean, places: SwitchPlaces) {
  const timeScale = useTimeScale()
  const onShare = useAnimatedValue(readOnShare(isOn))

  useEffect(
    function slideThumb() {
      const slide = Animated.timing(onShare, {
        toValue: readOnShare(isOn),
        duration: SLIDE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      slide.start()
    },
    [isOn, onShare, timeScale],
  )

  const left = onShare.interpolate({
    inputRange: [0, 1],
    outputRange: [places.off.left, places.on.left],
  })

  return { onShare, left }
}

function readOnShare(isOn: boolean) {
  if (isOn) {
    return 1
  }

  return 0
}

const SLIDE_MILLISECONDS = 180
