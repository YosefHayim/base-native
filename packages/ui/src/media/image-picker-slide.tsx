import { useEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import { design } from '../design/design'
import { useVibration } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { scrollsUpAndDown } from '../device/web-touches'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import {
  keepAmount,
  MOST_AMOUNT,
  slideAmount,
  writeAmount,
} from './image-picker-amounts'

interface PhotoSlideAreaProps {
  // Such as "Light". Nothing until a tool is chosen, and then only holding works.
  label: string | null
  amount: number
  photoWidth: number
  isRightToLeft: boolean
  disabled: boolean
  onAmountChange: (amount: number) => void
  onOriginalShownChange: (isShown: boolean) => void
}

const MOVES_AFTER = 6
const HOLD_MILLISECONDS = 260
const KEY_STEP = 5
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

// Lies over the whole photo. A finger that moves sideways changes the amount, and
// one that rests shows the photo as it was.
export function PhotoSlideArea({
  label,
  amount,
  photoWidth,
  isRightToLeft,
  disabled,
  onAmountChange,
  onOriginalShownChange,
}: PhotoSlideAreaProps) {
  const vibrate = useVibration()
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const slide = useRef({ pageX: 0, startAmount: 0, hasMoved: false })

  useEffect(function stopHoldWhenGone() {
    return function stopHold() {
      clearTimeout(holdTimer.current)
    }
  }, [])

  function changeAmount(nextAmount: number) {
    if (disabled || nextAmount == amount) {
      return
    }

    if (nextAmount == 0 || Math.abs(nextAmount) == MOST_AMOUNT) {
      vibrate('tick')
    }

    onAmountChange(nextAmount)
  }

  function canTakeTouch() {
    return disabled == false
  }

  function startTouch(event: GestureResponderEvent) {
    slide.current = {
      pageX: event.nativeEvent.pageX,
      startAmount: amount,
      hasMoved: false,
    }

    clearTimeout(holdTimer.current)
    holdTimer.current = setTimeout(function showOriginal() {
      onOriginalShownChange(true)
    }, HOLD_MILLISECONDS)
  }

  function followTouch(event: GestureResponderEvent) {
    const movedAcross = event.nativeEvent.pageX - slide.current.pageX

    if (
      Math.abs(movedAcross) > MOVES_AFTER &&
      slide.current.hasMoved == false
    ) {
      slide.current.hasMoved = true
      clearTimeout(holdTimer.current)
      onOriginalShownChange(false)
    }

    if (slide.current.hasMoved == false || label == null || photoWidth == 0) {
      return
    }

    const nextAmount = slideAmount({
      startAmount: slide.current.startAmount,
      movedAcross,
      photoWidth,
      isRightToLeft,
    })

    changeAmount(nextAmount)
  }

  function finishTouch() {
    clearTimeout(holdTimer.current)
    onOriginalShownChange(false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextAmount = readAmountAfterKey(event.nativeEvent.key)

    if (nextAmount == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    changeAmount(keepAmount(nextAmount))
  }

  function readAmountAfterKey(key: string) {
    let stepToTheRight = KEY_STEP

    if (isRightToLeft) {
      stepToTheRight = -KEY_STEP
    }

    switch (key) {
      case 'ArrowRight':
        return amount + stepToTheRight

      case 'ArrowLeft':
        return amount - stepToTheRight

      case 'ArrowUp':
        return amount + KEY_STEP

      case 'ArrowDown':
        return amount - KEY_STEP

      case 'Home':
        return -MOST_AMOUNT

      case 'End':
        return MOST_AMOUNT

      default:
        return null
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeAmount(keepAmount(amount + KEY_STEP))
        return

      case 'decrement':
        changeAmount(keepAmount(amount - KEY_STEP))
    }
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: startTouch,
    onMove: followTouch,
    onEnd: finishTouch,
    onLose: finishTouch,
  })

  if (label == null) {
    return (
      <View {...frameTouches} style={looks.wholePhoto}>
        <View
          {...pictureTouches}
          aria-hidden={true}
          style={[looks.wholePhoto, looks.area, scrollsUpAndDown]}
        />
      </View>
    )
  }

  return (
    <View {...frameTouches} style={looks.wholePhoto}>
      <View
        {...pictureTouches}
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: -MOST_AMOUNT,
          max: MOST_AMOUNT,
          now: amount,
          text: writeAmount(amount),
        }}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        style={[looks.wholePhoto, looks.area, scrollsUpAndDown]}
        tabIndex={0}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  wholePhoto: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  area: {
    cursor: 'pointer',
    userSelect: 'none',
    outlineColor: design.viewerInk,
    ...drawInsideRing(12),
    // A thin line is lost on a photo.
    outlineWidth: 2,
  },
})
