import { useRef } from 'react'
import type { GestureResponderEvent } from 'react-native'

import { keepFinger } from './keep-finger'

interface SidewaysDrag {
  // It can be pulled up or down as well, so the page never gets the finger.
  alsoGoesUpOrDown?: boolean
  canStart: () => boolean
  onStart: (event: GestureResponderEvent) => void
  onMove: (event: GestureResponderEvent) => void
  onEnd: (event: GestureResponderEvent) => void
  // The page took the finger to scroll.
  onLose: () => void
}

interface FingerPoint {
  pageX: number
  pageY: number
}

const SIDEWAYS_START = 4

// For a wide picture that a finger pulls sideways, while a finger that moves up
// or down on it still scrolls the page. Android decides that when the finger
// comes to a view. So the picture lets the page scroll at first, and once the
// finger moves sideways, the frame around the picture takes it over and keeps it.
export function useSidewaysDrag({
  alsoGoesUpOrDown = false,
  canStart,
  onStart,
  onMove,
  onEnd,
  onLose,
}: SidewaysDrag) {
  const start = useRef<FingerPoint | null>(null)
  const isWithFrame = useRef(false)

  function startOnPicture(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    start.current = { pageX, pageY }
    isWithFrame.current = false
    onStart(event)

    return alsoGoesUpOrDown
  }

  function mayGiveFingerAway() {
    return alsoGoesUpOrDown == false || isWithFrame.current
  }

  function takeSidewaysFinger(event: GestureResponderEvent) {
    if (start.current == null) {
      return false
    }

    const { pageX, pageY } = event.nativeEvent
    const movedAcross = Math.abs(pageX - start.current.pageX)
    const movedDown = Math.abs(pageY - start.current.pageY)

    if (movedAcross < SIDEWAYS_START || movedAcross < movedDown) {
      return false
    }

    isWithFrame.current = true

    return true
  }

  function endDrag(event: GestureResponderEvent) {
    start.current = null
    onEnd(event)
  }

  function loseDrag() {
    start.current = null
    onLose()
  }

  function leavePicture() {
    if (isWithFrame.current == false) {
      loseDrag()
    }
  }

  const pictureTouches = {
    onResponderGrant: startOnPicture,
    onResponderMove: onMove,
    onResponderRelease: endDrag,
    onResponderTerminate: leavePicture,
    onResponderTerminationRequest: mayGiveFingerAway,
    onStartShouldSetResponder: canStart,
  }

  const frameTouches = {
    onMoveShouldSetResponderCapture: takeSidewaysFinger,
    onResponderGrant: keepFinger,
    onResponderMove: onMove,
    onResponderRelease: endDrag,
    onResponderTerminate: loseDrag,
    onResponderTerminationRequest: refuseToGive,
  }

  return { pictureTouches, frameTouches }
}

function refuseToGive() {
  return false
}
