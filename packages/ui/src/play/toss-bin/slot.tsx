import { type ComponentRef, type ReactNode, useRef } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'

import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useScrollsUnlessThrown } from '../use-scrolls-unless-thrown'

interface TossBinSlotProps {
  label: string
  // Away means in a hand, on its way or in the bin. Its place stays free.
  isAway: boolean
  disabled: boolean
  children: ReactNode
  onMeasure: (event: LayoutChangeEvent) => void
  onHold: (event: GestureResponderEvent) => boolean
  onMove: (event: GestureResponderEvent) => void
  onLetGo: (event: GestureResponderEvent) => void
  onLose: () => void
  onPress: () => void
}

// The place of one thing on the desk. An empty place brings its thing back.
export function TossBinSlot({
  label,
  isAway,
  disabled,
  children,
  onMeasure,
  onHold,
  onMove,
  onLetGo,
  onLose,
  onPress,
}: TossBinSlotProps) {
  const styles = useStyles(createStyles)
  const touchAreaRef = useRef<ComponentRef<typeof View>>(null)

  useScrollsUnlessThrown(touchAreaRef)

  function takesTouch() {
    return disabled == false
  }

  function pressUnlessDisabled() {
    if (disabled == false) {
      onPress()
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      pressUnlessDisabled()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      pressUnlessDisabled()
    }
  }

  return (
    <View onLayout={onMeasure} style={styles.cell}>
      <View
        accessibilityActions={[{ name: 'activate', label }]}
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-disabled={disabled}
        accessible
        onAccessibilityAction={pressUnlessDisabled}
        onKeyDown={handleKeyDown}
        onResponderGrant={onHold}
        onResponderMove={onMove}
        onResponderRelease={onLetGo}
        onResponderTerminate={onLose}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={takesTouch}
        ref={touchAreaRef}
        style={[styles.touchArea, disabled && styles.disabled]}
        tabIndex={pickTabIndex(disabled)}
        {...(Platform.OS == 'web' && { onClick: handleWebClick })}
      >
        {isAway && <View style={styles.freePlace} />}

        <View
          aria-hidden={isAway}
          pointerEvents="none"
          style={[styles.thing, isAway && styles.awayThing]}
        >
          {children}
        </View>
      </View>
    </View>
  )
}

function keepTouch() {
  return false
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cell: {
      width: '50%',
      padding: CELL_GAP / 2,
    },
    touchArea: {
      flexGrow: 1,
      minHeight: 56,
      borderRadius: design.radiusLarge,
      cursor: 'pointer',
      userSelect: 'none',
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    thing: {
      flexGrow: 1,
    },
    awayThing: {
      opacity: 0,
    },
    freePlace: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.switchTrack,
      borderRadius: design.radiusLarge,
    },
  })

  return styles
}

export const CELL_GAP = 8

prepareStyles(createStyles)
