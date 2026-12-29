import { type RefObject, useEffect, useRef } from 'react'
import type { GestureResponderEvent } from 'react-native'
import { KEEP_FINGER } from '../device/keep-finger'
import { readPageElement } from '../lists-and-tables/reorder-list-page'
import type { DeskPoint } from './document-viewer-rules'

// How far two fingers are apart, and the point between them.
interface Fingers {
  span: number
  middle: DeskPoint
}

export interface PinchAnswers {
  // The growth since the two fingers landed, around the point between them.
  onStretch: (growth: number, middle: DeskPoint) => void
  onRelease: () => void
  onDoubleTap: (point: DeskPoint) => void
}

interface Tap extends DeskPoint {
  at: number
}

const DOUBLE_TAP_MILLISECONDS = 280
const TAP_SLOP = 10

// Two fingers belong to the document, one scrolls it as always.
export function usePinch(answers: PinchAnswers) {
  const startFingers = useRef<Fingers | null>(null)
  const touchStart = useRef<Tap | null>(null)
  const lastTap = useRef<Tap | null>(null)

  function hasTwoFingers(event: GestureResponderEvent) {
    return event.nativeEvent.touches.length == 2
  }

  function rememberStart(event: GestureResponderEvent) {
    startFingers.current = readFingers(event)
    lastTap.current = null

    return KEEP_FINGER
  }

  function stretch(event: GestureResponderEvent) {
    const fingers = readFingers(event)

    if (fingers == null) {
      return
    }

    if (startFingers.current == null) {
      startFingers.current = fingers
      return
    }

    // Lifting two fingers is no tap.
    touchStart.current = null

    const growth = fingers.span / startFingers.current.span

    answers.onStretch(growth, startFingers.current.middle)
  }

  function release() {
    startFingers.current = null
    answers.onRelease()
  }

  function keepFingers() {
    return false
  }

  function rememberTouch(event: GestureResponderEvent) {
    touchStart.current = readTap(event)
  }

  function countTaps(event: GestureResponderEvent) {
    const tap = readTap(event)

    if (
      touchStart.current == null ||
      isNear(touchStart.current, tap) == false
    ) {
      lastTap.current = null
      return
    }

    const isSecondTap =
      lastTap.current != null &&
      isNear(lastTap.current, tap) &&
      tap.at - lastTap.current.at < DOUBLE_TAP_MILLISECONDS

    if (isSecondTap) {
      lastTap.current = null
      answers.onDoubleTap(tap)
      return
    }

    lastTap.current = tap
  }

  return {
    onStartShouldSetResponderCapture: hasTwoFingers,
    onMoveShouldSetResponderCapture: hasTwoFingers,
    onResponderGrant: rememberStart,
    onResponderMove: stretch,
    onResponderRelease: release,
    onResponderTerminate: release,
    onResponderTerminationRequest: keepFingers,
    onTouchStart: rememberTouch,
    onTouchEnd: countTaps,
  }
}

function readFingers(event: GestureResponderEvent): Fingers | null {
  const [first, second] = event.nativeEvent.touches

  if (first == null || second == null) {
    return null
  }

  return {
    span: Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY),
    middle: {
      across: (first.pageX + second.pageX) / 2,
      down: (first.pageY + second.pageY) / 2,
    },
  }
}

function readTap(event: GestureResponderEvent): Tap {
  // A browser only gives the place of each finger, not of the whole event.
  const [finger = event.nativeEvent] = event.nativeEvent.changedTouches

  return { across: finger.pageX, down: finger.pageY, at: event.timeStamp }
}

function isNear(tap: DeskPoint, other: DeskPoint): boolean {
  const distance = Math.hypot(tap.across - other.across, tap.down - other.down)

  return distance < TAP_SLOP
}

interface PageTouches {
  touches: { length: number }
  preventDefault: () => void
}

interface TouchedElement {
  addEventListener: (
    name: 'touchmove',
    listener: (event: PageTouches) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: 'touchmove',
    listener: (event: PageTouches) => void,
  ) => void
}

// Otherwise a browser would make the whole web page larger as well.
export function useKeepsPageSize(deskRef: RefObject<unknown>) {
  useEffect(
    function stopPageZoom() {
      const desk = deskRef.current

      if (readPageElement(desk) == null || isTouched(desk) == false) {
        return
      }

      const element = desk

      function keepPageSize(event: PageTouches) {
        if (event.touches.length > 1) {
          event.preventDefault()
        }
      }

      element.addEventListener('touchmove', keepPageSize, { passive: false })

      return function stopKeeping() {
        element.removeEventListener('touchmove', keepPageSize)
      }
    },
    [deskRef],
  )
}

function isTouched(node: unknown): node is TouchedElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
