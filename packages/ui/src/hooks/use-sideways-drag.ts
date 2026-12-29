import { useRef } from 'react'
import { type GestureResponderEvent, Platform } from 'react-native'

import { keepFinger } from '../device/keep-finger'

interface SidewaysDrag {
  // It can be pulled up or down as well, so the page never gets the finger.
  alsoGoesUpOrDown?: boolean
  // A mouse or two fingers also move it up or down, but one finger scrolls.
  hearsEveryMove?: boolean
  canStart: () => boolean
  onStart: (event: GestureResponderEvent) => void
  onMove: (event: GestureResponderEvent) => void
  // Also the end of a press that never moved.
  onEnd: (event: GestureResponderEvent) => void
  // The finger moved up or down to scroll the page, so nothing may change.
  onLose?: () => void
}

interface FingerPoint {
  pageX: number
  pageY: number
}

const SIDEWAYS_START = 4
const LONGEST_PRESS_MOVE = 10

// For a wide picture that a finger pulls sideways, while a finger that moves up
// or down on it still scrolls the page. Android decides that when the finger
// comes to a view. So the picture lets the page scroll at first, and once the
// finger moves sideways, the frame around the picture takes it over and keeps it.
export function useSidewaysDrag({
  alsoGoesUpOrDown = false,
  hearsEveryMove = false,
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

  // Selected text or a wheel would end the press of a mouse, so in a browser
  // only the frame may ask.
  function mayGiveFingerAway() {
    if (isWithFrame.current) {
      return true
    }

    return alsoGoesUpOrDown == false && Platform.OS != 'web'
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

  function moveOnPicture(event: GestureResponderEvent) {
    if (alsoGoesUpOrDown || hearsEveryMove) {
      onMove(event)
    }
  }

  function endOnPicture(event: GestureResponderEvent) {
    if (alsoGoesUpOrDown || hearsEveryMove) {
      endDrag(event)
      return
    }

    const startY = start.current?.pageY ?? 0
    const movedDown = Math.abs(event.nativeEvent.pageY - startY)

    // The page may be at its end and leave the finger here. That is no press.
    if (movedDown > LONGEST_PRESS_MOVE) {
      loseDrag()
      return
    }

    endDrag(event)
  }

  function endDrag(event: GestureResponderEvent) {
    start.current = null
    onEnd(event)
  }

  function loseDrag() {
    start.current = null
    onLose?.()
  }

  function leavePicture() {
    if (isWithFrame.current == false) {
      loseDrag()
    }
  }

  const pictureTouches = {
    onResponderGrant: startOnPicture,
    onResponderMove: moveOnPicture,
    onResponderRelease: endOnPicture,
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
