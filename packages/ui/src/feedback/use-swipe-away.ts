import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  Platform,
  type PointerEvent,
} from 'react-native'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'

export type ToastEdge = 'top' | 'bottom'

type SwipeAxis = 'across' | 'down'

interface FingerPoint {
  across: number
  down: number
  time: number
}

interface Swipe {
  axis: SwipeAxis
  distance: number
  speed: number
  latestPoint: FingerPoint
}

interface FingerMove {
  edge: ToastEdge
  from: FingerPoint
  to: FingerPoint
}

interface SwipeRelease {
  axis: SwipeAxis
  distance: number
  speed: number
}

interface SwipeAwaySettings {
  edge: ToastEdge
  // The toast's own opacity, so a toast that leaves can fade while it flies.
  opacity: Animated.Value
  // Without it there is nothing to dismiss, so the toast stays where it is.
  onSwipeAway: (() => void) | null
  // A finger that pressed the plate itself, and none of the buttons on it.
  onTap: (() => void) | null
}

export function useSwipeAway({
  edge,
  opacity,
  onSwipeAway,
  onTap,
}: SwipeAwaySettings) {
  const across = useAnimatedValue(0)
  const down = useAnimatedValue(0)
  const [isTouched, setIsTouched] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isSwiping, setIsSwiping] = useState(false)
  const startPointRef = useRef<FingerPoint | null>(null)
  const swipeRef = useRef<Swipe | null>(null)
  const isTapRef = useRef(false)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  function pickOffset(axis: SwipeAxis) {
    if (axis == 'across') {
      return across
    }

    return down
  }

  function rememberStart(event: GestureResponderEvent) {
    startPointRef.current = readFingerPoint(event)
    isTapRef.current = false

    // A mouse that starts on the words selects them, and does not swipe.
    if (isHovered && isOnWords(event)) {
      startPointRef.current = null
    }

    return false
  }

  // React Native asks the plate only when no button on it took the press.
  function rememberTap() {
    isTapRef.current = true

    return false
  }

  function claimSwipe(event: GestureResponderEvent) {
    const startPoint = startPointRef.current

    if (startPoint == null || onSwipeAway == null) {
      return false
    }

    const fingerPoint = readFingerPoint(event)
    const move = { edge, from: startPoint, to: fingerPoint }
    const axis = pickSwipeAxis(move)

    if (axis == null) {
      return false
    }

    swipeRef.current = {
      axis,
      distance: measureSwipe(axis, move),
      speed: measureSpeed(axis, move),
      latestPoint: fingerPoint,
    }
    isTapRef.current = false

    return true
  }

  function startSwipe() {
    across.stopAnimation()
    down.stopAnimation()
    setIsSwiping(true)

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    const startPoint = startPointRef.current
    const swipe = swipeRef.current

    if (startPoint == null || swipe == null) {
      return
    }

    const fingerPoint = readFingerPoint(event)
    const wholeMove = { edge, from: startPoint, to: fingerPoint }
    const lastMove = { edge, from: swipe.latestPoint, to: fingerPoint }

    swipe.distance = measureSwipe(swipe.axis, wholeMove)
    swipe.speed = measureSpeed(swipe.axis, lastMove)
    swipe.latestPoint = fingerPoint

    pickOffset(swipe.axis).setValue(swipe.distance)
  }

  function endSwipe(event: GestureResponderEvent) {
    const swipe = swipeRef.current

    swipeRef.current = null
    setIsSwiping(false)

    if (swipe == null) {
      return
    }

    const offset = pickOffset(swipe.axis)
    const restedMilliseconds =
      event.nativeEvent.timestamp - swipe.latestPoint.time

    if (restedMilliseconds > RESTING_MILLISECONDS) {
      swipe.speed = 0
    }

    if (isSwipedAway(swipe) && onSwipeAway != null) {
      flyAway(offset, swipe.distance, onSwipeAway)
      return
    }

    springBack(offset)
  }

  function cancelSwipe() {
    swipeRef.current = null
    setIsSwiping(false)
    springBack(across)
    springBack(down)
  }

  function springBack(offset: Animated.Value) {
    if (isMotionReduced) {
      offset.setValue(0)
      return
    }

    Animated.spring(offset, {
      toValue: 0,
      stiffness: 320,
      damping: 30,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function flyAway(
    offset: Animated.Value,
    distance: number,
    leave: () => void,
  ) {
    if (isMotionReduced) {
      leave()
      return
    }

    const flight = Animated.timing(offset, {
      toValue: distance + Math.sign(distance) * FLIGHT_DISTANCE,
      duration: FLIGHT_MILLISECONDS * timeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: FLIGHT_MILLISECONDS * timeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    Animated.parallel([flight, fade]).start(function leaveAfterFlight({
      finished,
    }) {
      if (finished) {
        leave()
      }
    })
  }

  function handleTouchStart() {
    setIsTouched(true)
  }

  function handleTouchEnd() {
    setIsTouched(false)

    if (isTapRef.current) {
      isTapRef.current = false
      onTap?.()
    }
  }

  function handleTouchCancel() {
    isTapRef.current = false
    setIsTouched(false)
  }

  function handlePointerEnter(event: PointerEvent) {
    // A finger that lifts never "leaves", so only a mouse counts as hovering.
    if (event.nativeEvent.pointerType == 'mouse') {
      setIsHovered(true)
    }
  }

  function handlePointerLeave() {
    setIsHovered(false)
  }

  useEffect(
    function stopMovingWhenGone() {
      return function stopMoving() {
        across.stopAnimation()
        down.stopAnimation()
      }
    },
    [across, down],
  )

  const isHeld = isTouched || isHovered || isSwiping

  return {
    isHeld,
    moves: [{ translateX: across }, { translateY: down }],
    plateHandlers: {
      onMoveShouldSetResponder: claimSwipe,
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      onResponderGrant: startSwipe,
      onResponderMove: followFinger,
      onResponderRelease: endSwipe,
      onResponderTerminate: cancelSwipe,
      onResponderTerminationRequest: refuseToLetGo,
      onStartShouldSetResponder: rememberTap,
      onStartShouldSetResponderCapture: rememberStart,
      onTouchCancel: handleTouchCancel,
      onTouchEnd: handleTouchEnd,
      onTouchStart: handleTouchStart,
    },
    pointerEvents: pickPointerEvents(isSwiping),
  }
}

const IS_WEB = Platform.OS == 'web'
const SWIPE_START_DISTANCE = 8
const FAR_ACROSS = 72
// Below a toast there is little screen left to swipe on.
const FAR_TO_EDGE = 32
const FAST_PIXELS_PER_MILLISECOND = 0.4
const RESTING_MILLISECONDS = 100
const FLIGHT_DISTANCE = 160
const FLIGHT_MILLISECONDS = 180

// In a browser a drag selects words and scrolls the page. On the plate itself
// it moves the toast instead.
export const swipePlateLook =
  IS_WEB &&
  ({ cursor: 'auto', touchAction: 'none', userSelect: 'none' } as const)

// The words can still be selected with a mouse, as before.
export const swipeWordsLook = IS_WEB && ({ userSelect: 'text' } as const)

function refuseToLetGo() {
  return false
}

// A drag that ends on a button must not press it, so the buttons hear nothing
// until the finger lifts.
function pickPointerEvents(isSwiping: boolean): 'auto' | 'box-only' {
  if (isSwiping) {
    return 'box-only'
  }

  return 'auto'
}

function readFingerPoint(event: GestureResponderEvent): FingerPoint {
  return {
    across: event.nativeEvent.pageX,
    down: event.nativeEvent.pageY,
    time: event.nativeEvent.timestamp,
  }
}

export function pickSwipeAxis(move: FingerMove): SwipeAxis | null {
  const movedAcross = Math.abs(measureSwipe('across', move))
  const movedToEdge = Math.abs(measureSwipe('down', move))
  const movedDown = Math.abs(move.to.down - move.from.down)

  if (movedAcross >= SWIPE_START_DISTANCE && movedAcross > movedDown) {
    return 'across'
  }

  if (movedToEdge >= SWIPE_START_DISTANCE && movedToEdge > movedAcross) {
    return 'down'
  }

  return null
}

// Sideways a toast follows both ways. Up or down it follows only toward the
// edge it came from.
export function measureSwipe(axis: SwipeAxis, move: FingerMove): number {
  if (axis == 'across') {
    return move.to.across - move.from.across
  }

  const movedDown = move.to.down - move.from.down

  if (move.edge == 'top') {
    return Math.min(0, movedDown)
  }

  return Math.max(0, movedDown)
}

function measureSpeed(axis: SwipeAxis, move: FingerMove): number {
  const milliseconds = Math.max(1, move.to.time - move.from.time)

  if (axis == 'across') {
    return (move.to.across - move.from.across) / milliseconds
  }

  return (move.to.down - move.from.down) / milliseconds
}

export function isSwipedAway({ axis, distance, speed }: SwipeRelease): boolean {
  if (Math.abs(speed) >= FAST_PIXELS_PER_MILLISECOND) {
    return Math.sign(speed) == Math.sign(distance)
  }

  if (axis == 'across') {
    return Math.abs(distance) >= FAR_ACROSS
  }

  return Math.abs(distance) >= FAR_TO_EDGE
}

interface PageStyleHost {
  getComputedStyle: (element: unknown) => {
    getPropertyValue: (name: string) => string
  }
}

function canReadPageStyles(host: object): host is PageStyleHost {
  return (
    'getComputedStyle' in host && typeof host.getComputedStyle == 'function'
  )
}

// Every browser knows this older name, also Safari.
const SELECT_STYLE_NAME = '-webkit-user-select'

function isOnWords(event: GestureResponderEvent): boolean {
  const host: object = globalThis

  if (IS_WEB == false || canReadPageStyles(host) == false) {
    return false
  }

  const pageStyle = host.getComputedStyle(event.target)

  return pageStyle.getPropertyValue(SELECT_STYLE_NAME) == 'text'
}
