import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { pickHigherStop, pickLowerStop, pickPressedStop } from './rules'

interface SheetHandleProps {
  label: string
  shownStop: number
  stops: readonly number[]
  onStopChange: (nextStop: number) => void
}

// The header around it takes the touches, so a fast drag cannot slip off the
// small handle.
export function SheetHandle({
  label,
  shownStop,
  stops,
  onStopChange,
}: SheetHandleProps) {
  const styles = useStyles(createStyles)
  const shownPercent = Math.round(shownStop * 100)

  function raiseSheet() {
    onStopChange(pickHigherStop(shownStop, stops))
  }

  function lowerSheet() {
    onStopChange(pickLowerStop(shownStop, stops))
  }

  function pressHandle() {
    onStopChange(pickPressedStop(shownStop, stops))
  }

  function handleKeyDown(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Enter') {
      pressHandle()
    }

    if (event.nativeEvent.key == 'ArrowUp') {
      event.preventDefault()
      raiseSheet()
    }

    if (event.nativeEvent.key == 'ArrowDown') {
      event.preventDefault()
      lowerSheet()
    }
  }

  function handleScreenReaderAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'activate') {
      pressHandle()
    }

    if (event.nativeEvent.actionName == 'increment') {
      raiseSheet()
    }

    if (event.nativeEvent.actionName == 'decrement') {
      lowerSheet()
    }
  }

  return (
    <View
      accessible
      accessibilityActions={HANDLE_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={shownPercent}
      aria-valuetext={`${shownPercent}%`}
      style={styles.handle}
      tabIndex={0}
      onAccessibilityAction={handleScreenReaderAction}
      onKeyDown={handleKeyDown}
    >
      <SheetHandleBar />
    </View>
  )
}

export function SheetHandleBar() {
  const styles = useStyles(createStyles)

  return <View style={styles.bar} />
}

const HANDLE_ACTIONS = [{ name: 'activate' }, ...ADJUST_ACTIONS]

const BAR_HEIGHT = 5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    handle: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 96,
      height: design.controlHeightExtraSmall,
      borderRadius: design.radiusMedium,
    },
    bar: {
      width: 40,
      height: BAR_HEIGHT,
      borderRadius: BAR_HEIGHT / 2,
      backgroundColor: design.ring,
    },
  })

  return styles
}

prepareStyles(createStyles)
