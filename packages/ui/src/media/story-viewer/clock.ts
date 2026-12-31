import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  Platform,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'

interface SlideClock {
  // A new key starts from nothing, the same key goes on where it stopped.
  slideKey: string
  milliseconds: number
  running: boolean
  onEnd: () => void
}

export function useSlideClock({
  slideKey,
  milliseconds,
  running,
  onEnd,
}: SlideClock): Animated.Value {
  const progress = useAnimatedValue(0)
  const spentTime = useRef({ slideKey, milliseconds: 0 })
  const tellEnd = useEffectEvent(onEnd)

  useLayoutEffect(
    function runClock() {
      if (spentTime.current.slideKey != slideKey) {
        spentTime.current = { slideKey, milliseconds: 0 }
        progress.setValue(0)
      }

      if (running == false) {
        return
      }

      const startedAt = Date.now()
      const leftMilliseconds = Math.max(
        milliseconds - spentTime.current.milliseconds,
        0,
      )

      Animated.timing(progress, {
        toValue: 1,
        duration: leftMilliseconds,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      }).start()

      // The clock decides, not the movement, so both can't drift apart.
      const endTimer = setTimeout(function endSlide() {
        tellEnd()
      }, leftMilliseconds)

      return function stopClock() {
        clearTimeout(endTimer)
        spentTime.current.milliseconds += Date.now() - startedAt

        const spentShare = spentTime.current.milliseconds / milliseconds

        progress.stopAnimation()
        progress.setValue(Math.min(spentShare, 1))
      }
    },
    [running, milliseconds, slideKey, progress],
  )

  return progress
}

// Slides wait while the app is in the background, and never move on by
// themselves under a screen reader that is still reading.
export function useIsWatched(): boolean {
  const [isAppInFront, setIsAppInFront] = useState(true)
  const [isReaderOn, setIsReaderOn] = useState(false)

  useEffect(function followApp() {
    const appChanges = AppState.addEventListener(
      'change',
      function rememberApp(appState) {
        setIsAppInFront(appState == 'active')
      },
    )

    return function stopFollowing() {
      appChanges.remove()
    }
  }, [])

  useEffect(function followScreenReader() {
    // A browser never tells, and React Native Web then always answers yes.
    if (Platform.OS == 'web') {
      return
    }

    const readerChanges = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsReaderOn,
    )

    AccessibilityInfo.isScreenReaderEnabled().then(setIsReaderOn)

    return function stopFollowing() {
      readerChanges.remove()
    }
  }, [])

  return isAppInFront && isReaderOn == false
}
