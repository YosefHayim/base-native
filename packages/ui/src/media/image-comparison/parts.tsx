import { type ReactNode, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { type Direction, useDirection } from '../../design/direction'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { keepBetween } from '../../device/keep-between'
import { useOwnValue } from '../../hooks/use-own-value'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import type { EntrancePreset } from '../../motion/entrance/entrance'

export interface ImageComparisonProps {
  before: ReactNode
  after: ReactNode
  label: string
  beforeLabel?: string
  afterLabel?: string
  value?: number
  defaultValue?: number
  onValueChange?: (percentBefore: number) => void
  step?: number
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ComparisonDrag {
  startX: number
  startPercent: number
  hasMoved: boolean
}

interface HandleDrag {
  startPercent: number
  movedX: number
  width: number
  direction: Direction
}

type ComparisonFrameProps = ImageComparisonProps & {
  frameStyle: StyleProp<ViewStyle>
  renderPictures: (percent: number) => ReactNode
}

// The frame that a finger, the keys and a screen reader move the handle in.
// The pictures in it ignore touches, so a tap is measured from the edge of the
// control and a browser does not start to drag the picture itself.
export function ComparisonFrame({
  label,
  beforeLabel,
  value,
  defaultValue = 50,
  onValueChange,
  step = 5,
  disabled = false,
  frameStyle,
  renderPictures,
}: ComparisonFrameProps) {
  const direction = useDirection()
  const [currentPercent, setCurrentPercent] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const width = useRef(0)
  const drag = useRef<ComparisonDrag | null>(null)

  const percent = keepInRange(currentPercent)
  const spokenPercent = Math.round(percent)

  function changePercent(nextPercent: number) {
    const keptPercent = keepInRange(nextPercent)

    if (disabled || keptPercent == percent) {
      return
    }

    setCurrentPercent(keptPercent)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    width.current = event.nativeEvent.layout.width
  }

  function canDrag() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      startX: event.nativeEvent.pageX,
      startPercent: percent,
      hasMoved: false,
    }
  }

  function followDrag(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedX = event.nativeEvent.pageX - drag.current.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      drag.current.hasMoved = true
    }

    if (drag.current.hasMoved == false) {
      return
    }

    const nextPercent = dragHandle({
      startPercent: drag.current.startPercent,
      movedX,
      width: width.current,
      direction,
    })

    changePercent(nextPercent)
  }

  // A tap without a drag brings the handle to the finger.
  function finishDrag(event: GestureResponderEvent) {
    const isTap = drag.current?.hasMoved == false

    drag.current = null

    if (isTap && width.current > 0) {
      changePercent(
        readTappedPercent({
          tappedX: event.nativeEvent.locationX,
          width: width.current,
          direction,
        }),
      )
    }
  }

  function forgetDrag() {
    drag.current = null
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canDrag,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: finishDrag,
    onLose: forgetDrag,
  })

  function handleKeyDown(event: KeyDownEvent) {
    const nextPercent = readKeyedPercent({
      key: event.nativeEvent.key,
      percent,
      step,
      direction,
    })

    if (nextPercent == null) {
      return
    }

    event.preventDefault()
    changePercent(nextPercent)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changePercent(percent + step)
        return

      case 'decrement':
        changePercent(percent - step)
    }
  }

  return (
    <BackSwipeHold disabled={disabled}>
      <View {...frameTouches}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          aria-disabled={disabled}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={spokenPercent}
          aria-valuetext={describePercent(spokenPercent, beforeLabel)}
          accessible
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          style={frameStyle}
          tabIndex={pickTabIndex(disabled)}
          {...pictureTouches}
        >
          {renderPictures(percent)}
        </View>
      </View>
    </BackSwipeHold>
  )
}

const SHORTEST_DRAG = 4

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

function describePercent(percent: number, beforeLabel: string | undefined) {
  if (beforeLabel == null) {
    return `${percent}%`
  }

  return `${percent}% ${beforeLabel}`
}

// Keeps one decimal: with whole percents the handle would jump on a wide picture.
export function keepInRange(percent: number): number {
  const roundedPercent = Math.round(percent * 10) / 10

  return keepBetween(roundedPercent, 0, 100)
}

export function dragHandle({
  startPercent,
  movedX,
  width,
  direction,
}: HandleDrag): number {
  if (width == 0) {
    return startPercent
  }

  const movedPercent = (movedX / width) * 100

  if (direction == 'rtl') {
    return keepInRange(startPercent - movedPercent)
  }

  return keepInRange(startPercent + movedPercent)
}

interface ComparisonTap {
  tappedX: number
  width: number
  direction: Direction
}

export function readTappedPercent({
  tappedX,
  width,
  direction,
}: ComparisonTap): number {
  if (direction == 'rtl') {
    return dragHandle({ startPercent: 100, movedX: tappedX, width, direction })
  }

  return dragHandle({ startPercent: 0, movedX: tappedX, width, direction })
}

interface ComparisonKey {
  key: string
  percent: number
  step: number
  direction: Direction
}

export function readKeyedPercent({
  key,
  percent,
  step,
  direction,
}: ComparisonKey): number | null {
  const forwardKey = pickForwardKey(direction)

  switch (key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      if (key == forwardKey) {
        return keepInRange(percent + step)
      }

      return keepInRange(percent - step)

    case 'ArrowUp':
      return keepInRange(percent + step)

    case 'ArrowDown':
      return keepInRange(percent - step)

    case 'Home':
      return 0

    case 'End':
      return 100

    default:
      return null
  }
}

function pickForwardKey(direction: Direction) {
  if (direction == 'rtl') {
    return 'ArrowLeft'
  }

  return 'ArrowRight'
}
