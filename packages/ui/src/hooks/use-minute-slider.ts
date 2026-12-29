import { useRef, useState } from 'react'
import type {
  AccessibilityActionEvent,
  GestureResponderEvent,
  KeyDownEvent,
} from 'react-native'

import type { Direction } from '../design/direction'
import {
  dragSun,
  keepInDay,
  LAST_MINUTE,
  readKeyedMinute,
  readTappedMinute,
} from '../maps-and-places/sun-path-day'

interface MinuteSlider {
  minute: number
  step: number
  width: number
  isRightToLeft: boolean
  // Room after the day that belongs to something else, such as a scale.
  endRoom?: number
  label: string
  spokenMoment: string
  onMinuteChange: (minute: number) => void
}

interface DayTouch {
  startX: number
  startMinute: number
  hasMoved: boolean
}

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const SHORTEST_DRAG = 4
const SPOKEN_STEP = 30

// A picture of one day that a finger, the keys and a screen reader can slide
// through. The day is laid out as in sun-path-day.
export function useMinuteSlider({
  minute,
  step,
  width,
  isRightToLeft,
  endRoom = 0,
  label,
  spokenMoment,
  onMinuteChange,
}: MinuteSlider) {
  const dayWidth = width - endRoom
  let direction: Direction = 'ltr'

  if (isRightToLeft) {
    direction = 'rtl'
  }

  const [isDragging, setIsDragging] = useState(false)
  const touch = useRef<DayTouch | null>(null)

  function changeMinute(nextMinute: number) {
    const keptMinute = keepInDay(nextMinute)

    if (keptMinute != minute) {
      onMinuteChange(keptMinute)
    }
  }

  function moveToStep(nextMinute: number) {
    changeMinute(Math.round(nextMinute / step) * step)
  }

  function takeTouch() {
    return true
  }

  function startTouch(event: GestureResponderEvent) {
    touch.current = {
      startX: event.nativeEvent.pageX,
      startMinute: minute,
      hasMoved: false,
    }
  }

  function followFinger(event: GestureResponderEvent) {
    if (touch.current == null) {
      return
    }

    const movedX = event.nativeEvent.pageX - touch.current.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      touch.current.hasMoved = true
      setIsDragging(true)
    }

    if (touch.current.hasMoved == false) {
      return
    }

    const { startMinute } = touch.current

    moveToStep(dragSun({ startMinute, movedX, width: dayWidth, direction }))
  }

  // A press without a drag moves the day to the finger.
  function finishTouch(event: GestureResponderEvent) {
    const isPress = touch.current?.hasMoved == false

    endTouch()

    if (isPress) {
      let pressedX = event.nativeEvent.locationX

      // From right to left, the end room lies on the left, before the day.
      if (isRightToLeft) {
        pressedX -= endRoom
      }

      moveToStep(readTappedMinute(pressedX, dayWidth, direction))
    }
  }

  function endTouch() {
    touch.current = null
    setIsDragging(false)
  }

  // Until the day moves, the page may still take the finger to scroll.
  function letPageScroll() {
    return touch.current?.hasMoved != true
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextMinute = readKeyedMinute({
      key: event.nativeEvent.key,
      minute,
      step,
      direction,
    })

    if (nextMinute == null) {
      return
    }

    // The arrow keys would also scroll the page.
    event.preventDefault()
    changeMinute(nextMinute)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeMinute(minute + SPOKEN_STEP)
        return

      case 'decrement':
        changeMinute(minute - SPOKEN_STEP)
    }
  }

  const sliderSettings = {
    accessibilityActions: ADJUST_ACTIONS,
    accessibilityLabel: label,
    accessibilityRole: 'adjustable',
    accessibilityValue: {
      min: 0,
      max: LAST_MINUTE,
      now: minute,
      text: spokenMoment,
    },
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    onResponderGrant: startTouch,
    onResponderMove: followFinger,
    onResponderRelease: finishTouch,
    onResponderTerminate: endTouch,
    onResponderTerminationRequest: letPageScroll,
    onStartShouldSetResponder: takeTouch,
    tabIndex: 0,
  } as const

  return { isDragging, sliderSettings }
}
