import { type ComponentRef, useEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type PointerEvent,
  StyleSheet,
  View,
} from 'react-native'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { readKeySteps } from '../day-agenda/block'
import type { AgendaTimes } from '../day-agenda/places'

interface HourChoiceProps {
  label: string
  // The chosen beginning, or nothing while no hour is chosen.
  from: number
  timeWords: string
  day: AgendaTimes
  onMove: (top: number) => void
  onPlace: (top: number) => void
  onStep: (steps: number) => void
  onConfirm: () => void
  onReturn: () => void
  onCancel: () => void
}

const CHOICE_ACTIONS = [...ADJUST_ACTIONS, { name: 'activate' }]

// Lies over the day while a pressed task waits for its hour. The gap follows
// the mouse, the arrow keys or a screen reader, and a press puts the task in.
export function HourChoice({
  label,
  from,
  timeWords,
  day,
  onMove,
  onPlace,
  onStep,
  onConfirm,
  onReturn,
  onCancel,
}: HourChoiceProps) {
  const choiceRef = useRef<ComponentRef<typeof View>>(null)

  useEffect(function takeFocus() {
    if (Platform.OS == 'web') {
      choiceRef.current?.focus()
    }
  }, [])

  function followMouse(event: PointerEvent) {
    const { pointerType, offsetY } = event.nativeEvent

    if (pointerType == 'mouse') {
      onMove(offsetY)
    }
  }

  function handlePress(event: GestureResponderEvent) {
    onPlace(event.nativeEvent.locationY)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    const steps = readKeySteps(key)

    if (steps != 0) {
      event.preventDefault()
      onStep(steps)
      return
    }

    switch (key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        onConfirm()
        return

      case 'Backspace':
      case 'Delete':
        event.preventDefault()
        onReturn()
        return

      case 'Escape':
        onCancel()
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        onStep(1)
        return

      case 'decrement':
        onStep(-1)
        return

      case 'activate':
        onConfirm()
    }
  }

  return (
    <View
      accessibilityActions={CHOICE_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      {...describeHour(from, day, timeWords)}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onPointerMove={followMouse}
      onResponderRelease={handlePress}
      onStartShouldSetResponder={takeTouch}
      ref={choiceRef}
      style={styles.layer}
      tabIndex={0}
    />
  )
}

function takeTouch() {
  return true
}

function describeHour(minute: number, day: AgendaTimes, words: string) {
  if (Platform.OS == 'web') {
    return {
      'aria-valuemin': day.from,
      'aria-valuemax': day.to,
      'aria-valuenow': minute,
      'aria-valuetext': words,
    }
  }

  return { 'aria-valuetext': words }
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 3,
    borderRadius: 8,
    cursor: 'pointer',
  },
})
