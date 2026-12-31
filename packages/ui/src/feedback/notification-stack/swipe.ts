import { useRef } from 'react'
import { Animated, type GestureResponderEvent } from 'react-native'
import { KEEP_FINGER } from '../../device/keep-finger'
import { canUseNativeDriver } from '../../device/native-driver'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { isSwipedAway } from '../use-swipe-away'

interface Swipe {
  startX: number
  startY: number
  latestX: number
  latestTime: number
  speed: number
}

interface SwipeSettings {
  shift: Animated.Value
  disabled: boolean
  onSwipedAway: () => void
}

interface FlightSettings {
  shift: Animated.Value
  // 1 flies to the right, -1 to the left.
  side: number
  isMotionReduced: boolean
  timeScale: number
  onGone: () => void
}

const SWIPE_START_DISTANCE = 8
const RESTING_MILLISECONDS = 100
const FLIGHT_MILLISECONDS = 240

export const FLIGHT_DISTANCE = 460

// Moves a card sideways with the finger. Up and down stays with the page.
export function useCardSwipe({ shift, disabled, onSwipedAway }: SwipeSettings) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const swipe = useRef<Swipe | null>(null)
  const hasSwiped = useRef(false)

  function rememberStart({ nativeEvent }: GestureResponderEvent) {
    hasSwiped.current = false
    swipe.current = {
      startX: nativeEvent.pageX,
      startY: nativeEvent.pageY,
      latestX: nativeEvent.pageX,
      latestTime: nativeEvent.timestamp,
      speed: 0,
    }

    return false
  }

  function claimSwipe({ nativeEvent }: GestureResponderEvent) {
    if (disabled || swipe.current == null) {
      return false
    }

    const across = Math.abs(nativeEvent.pageX - swipe.current.startX)
    const down = Math.abs(nativeEvent.pageY - swipe.current.startY)

    return across >= SWIPE_START_DISTANCE && across > down
  }

  function startSwipe() {
    hasSwiped.current = true
    shift.stopAnimation()

    return KEEP_FINGER
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    const current = swipe.current

    if (current == null) {
      return
    }

    const milliseconds = Math.max(1, nativeEvent.timestamp - current.latestTime)

    current.speed = (nativeEvent.pageX - current.latestX) / milliseconds
    current.latestX = nativeEvent.pageX
    current.latestTime = nativeEvent.timestamp
    shift.setValue(nativeEvent.pageX - current.startX)
  }

  function endSwipe({ nativeEvent }: GestureResponderEvent) {
    const current = swipe.current

    swipe.current = null

    if (current == null) {
      return
    }

    const restedMilliseconds = nativeEvent.timestamp - current.latestTime
    const distance = current.latestX - current.startX
    let { speed } = current

    if (restedMilliseconds > RESTING_MILLISECONDS) {
      speed = 0
    }

    if (isSwipedAway({ axis: 'across', distance, speed })) {
      flyAway({
        shift,
        side: Math.sign(distance),
        isMotionReduced,
        timeScale,
        onGone: onSwipedAway,
      })
      return
    }

    springBack()
  }

  function springBack() {
    swipe.current = null

    if (isMotionReduced) {
      shift.setValue(0)
      return
    }

    Animated.spring(shift, {
      toValue: 0,
      stiffness: 320,
      damping: 30,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  // A browser also reports a press when a drag ends on the card.
  function isAfterSwipe() {
    return hasSwiped.current
  }

  return {
    isAfterSwipe,
    swipeHandlers: {
      onStartShouldSetResponderCapture: rememberStart,
      onMoveShouldSetResponder: claimSwipe,
      onResponderGrant: startSwipe,
      onResponderMove: followFinger,
      onResponderRelease: endSwipe,
      onResponderTerminate: springBack,
      onResponderTerminationRequest: keepSwipe,
    },
  }
}

function keepSwipe() {
  return false
}

export function flyAway({
  shift,
  side,
  isMotionReduced,
  timeScale,
  onGone,
}: FlightSettings) {
  if (isMotionReduced) {
    onGone()
    return
  }

  const flight = Animated.timing(shift, {
    toValue: side * FLIGHT_DISTANCE,
    duration: FLIGHT_MILLISECONDS * timeScale,
    useNativeDriver: canUseNativeDriver(),
  })

  flight.start(function leaveAfterFlight({ finished }) {
    if (finished) {
      onGone()
    }
  })
}
