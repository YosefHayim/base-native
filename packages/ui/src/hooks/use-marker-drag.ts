import { useEffect, useRef, useState } from 'react'
import type { GestureResponderEvent } from 'react-native'
import { KEEP_FINGER } from '../device/keep-finger'

interface MarkerDragSettings {
  // Where the marker's middle is when the finger takes it, or nothing to take.
  readStartCenter: () => number | null
  onDrop: (center: number) => void
}

interface MarkerDrag {
  // The middle under the finger, or nothing while no finger carries the marker.
  heldCenter: number | null
  hasJustDropped: () => boolean
  touches: MarkerTouches
}

interface MarkerTouches {
  onStartShouldSetResponderCapture: (event: GestureResponderEvent) => boolean
  onMoveShouldSetResponderCapture: (event: GestureResponderEvent) => boolean
  onResponderGrant: () => void
  onResponderMove: (event: GestureResponderEvent) => void
  onResponderRelease: (event: GestureResponderEvent) => void
  onResponderTerminate: () => void
  onResponderTerminationRequest: () => boolean
}

const DRAG_STARTS_AT = 4

// A finger that moves sideways carries the marker. A finger that stays presses
// what is under it, and one that moves up or down scrolls the page.
export function useMarkerDrag({
  readStartCenter,
  onDrop,
}: MarkerDragSettings): MarkerDrag {
  const [heldCenter, setHeldCenter] = useState<number | null>(null)
  const fingerStart = useRef({ pageX: 0, pageY: 0 })
  const startCenter = useRef<number | null>(null)
  const isClickExpected = useRef(false)
  const dropTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function stopTimerWhenGone() {
    return function stopTimer() {
      clearTimeout(dropTimer.current)
    }
  }, [])

  function rememberStart(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    fingerStart.current = { pageX, pageY }

    return false
  }

  function isDraggedSideways(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const movedAcross = Math.abs(pageX - fingerStart.current.pageX)
    const movedDown = Math.abs(pageY - fingerStart.current.pageY)

    return movedAcross > DRAG_STARTS_AT && movedAcross > movedDown
  }

  function readCenter(event: GestureResponderEvent) {
    if (startCenter.current == null) {
      return null
    }

    const moved = event.nativeEvent.pageX - fingerStart.current.pageX

    return startCenter.current + moved
  }

  function pickUp() {
    startCenter.current = readStartCenter()
    setHeldCenter(startCenter.current)

    return KEEP_FINGER
  }

  function carry(event: GestureResponderEvent) {
    setHeldCenter(readCenter(event))
  }

  function drop(event: GestureResponderEvent) {
    const center = readCenter(event)

    ignoreNextClick()
    setHeldCenter(null)

    if (center != null) {
      onDrop(center)
    }
  }

  function letGo() {
    setHeldCenter(null)
  }

  // A browser also sends a click when the mouse lets go after a drag.
  function ignoreNextClick() {
    isClickExpected.current = true

    clearTimeout(dropTimer.current)
    dropTimer.current = setTimeout(function listenAgain() {
      isClickExpected.current = false
    }, 0)
  }

  function hasJustDropped() {
    return isClickExpected.current
  }

  return {
    heldCenter,
    hasJustDropped,
    touches: {
      onStartShouldSetResponderCapture: rememberStart,
      onMoveShouldSetResponderCapture: isDraggedSideways,
      onResponderGrant: pickUp,
      onResponderMove: carry,
      onResponderRelease: drop,
      onResponderTerminate: letGo,
      onResponderTerminationRequest: keepTouch,
    },
  }
}

function keepTouch() {
  return false
}
