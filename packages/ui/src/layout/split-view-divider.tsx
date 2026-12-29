import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { KEEP_FINGER } from '../device/keep-finger'
import { isKeyboardFocus } from '../device/undo-focus'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { showResizeCursor } from './split-view-focus'
import {
  isInMiddle,
  limitListWidth,
  pullToMiddle,
  readDividerPercent,
  readDraggedWidth,
  readKeyWidth,
  type SplitLimits,
} from './split-view-sizes'
import type { SplitViewWords } from './split-view-words'

interface SplitViewDividerProps {
  listWidth: number
  usualWidth: number
  limits: SplitLimits
  words: SplitViewWords
  onMove: (listWidth: number) => void
  // Told once, when the divider is let go.
  onSettle: (listWidth: number) => void
}

export function SplitViewDivider({
  listWidth,
  usualWidth,
  limits,
  words,
  onMove,
  onSettle,
}: SplitViewDividerProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const drag = useRef({ pageX: 0, startWidth: 0, width: 0 })
  const lastTapAt = useRef(0)
  const [isHeld, setIsHeld] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isPointed, setIsPointed] = useState(false)
  const percent = readDividerPercent(listWidth, limits)

  function startDrag(event: GestureResponderEvent) {
    // On the web a mouse drag also selects text unless the press is taken.
    event.preventDefault()
    drag.current = {
      pageX: event.nativeEvent.pageX,
      startWidth: listWidth,
      width: listWidth,
    }
    setIsHeld(true)

    return KEEP_FINGER
  }

  function followDrag(event: GestureResponderEvent) {
    const { pageX, startWidth, width } = drag.current
    const draggedWidth = readDraggedWidth({
      startWidth,
      movedRight: event.nativeEvent.pageX - pageX,
      isRightToLeft,
    })
    const pulledWidth = pullToMiddle(draggedWidth, limits.viewWidth)
    const nextWidth = limitListWidth(pulledWidth, limits)

    if (nextWidth == width) {
      return
    }

    if (isInMiddle(nextWidth, limits.viewWidth)) {
      vibrate('tick')
    }

    drag.current.width = nextWidth
    onMove(nextWidth)
  }

  function endDrag() {
    const { startWidth, width } = drag.current

    setIsHeld(false)

    if (width != startWidth) {
      onSettle(width)
      return
    }

    resetOnSecondTap()
  }

  function resetOnSecondTap() {
    const now = Date.now()
    const isSecondTap = now - lastTapAt.current < DOUBLE_TAP_MILLISECONDS

    lastTapAt.current = now

    if (isSecondTap) {
      settleAt(usualWidth)
    }
  }

  function settleAt(wantedWidth: number) {
    const nextWidth = limitListWidth(wantedWidth, limits)

    onMove(nextWidth)
    onSettle(nextWidth)
  }

  function moveByKey(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Enter') {
      settleAt(usualWidth)
      return
    }

    const keyWidth = readKeyWidth({ key, listWidth, isRightToLeft })

    if (keyWidth == null) {
      return
    }

    // The arrow keys would also scroll the page.
    event.preventDefault()
    settleAt(keyWidth)
  }

  function moveByScreenReader(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      settleAt(listWidth + SCREEN_READER_STEP)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      settleAt(listWidth - SCREEN_READER_STEP)
    }
  }

  const isActive = isHeld || isFocused

  return (
    <View
      accessibilityActions={[
        { name: 'increment', label: words.wider },
        { name: 'decrement', label: words.narrower },
      ]}
      accessibilityLabel={words.divider}
      accessibilityRole="adjustable"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      accessible
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={percent}
      focusable
      pointerEvents="box-none"
      style={[looks.divider, { start: listWidth - TOUCH_WIDTH / 2 }]}
      tabIndex={0}
      onAccessibilityAction={moveByScreenReader}
      onBlur={function loseFocus() {
        setIsFocused(false)
      }}
      onFocus={function takeFocus(event) {
        setIsFocused(isKeyboardFocus(event.target))
      }}
      onKeyDown={moveByKey}
      onMoveShouldSetResponder={claimTouch}
      onPointerEnter={function pointAt() {
        setIsPointed(true)
      }}
      onPointerLeave={function pointAway() {
        setIsPointed(false)
      }}
      onResponderGrant={startDrag}
      onResponderMove={followDrag}
      onResponderRelease={endDrag}
      onResponderTerminate={endDrag}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={claimTouch}
    >
      <View ref={showResizeCursor} style={looks.lineZone}>
        <View style={[looks.line, isActive && looks.activeLine]} />
      </View>

      {/* Only the grip is as wide as a finger needs, so the rows beside the
          line can still be pressed up to their end. */}
      <View ref={showResizeCursor} style={looks.gripZone}>
        <View
          style={[
            looks.grip,
            isPointed && looks.pointedGrip,
            isActive && looks.activeGrip,
            isFocused && looks.focusedGrip,
          ]}
        />
      </View>
    </View>
  )
}

function claimTouch() {
  return true
}

function keepTouch() {
  return false
}

const TOUCH_WIDTH = 44
const LINE_ZONE = 14
const GRIP_ZONE_HEIGHT = 88
const GRIP_HEIGHT = 36
const GRIP_WIDTH = 5
const DOUBLE_TAP_MILLISECONDS = 320
const SCREEN_READER_STEP = 40

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    divider: {
      position: 'absolute',
      zIndex: 2,
      top: 0,
      bottom: 0,
      width: TOUCH_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      outlineWidth: 0,
    },
    lineZone: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: LINE_ZONE,
      alignItems: 'center',
    },
    line: {
      width: 1,
      height: '100%',
      backgroundColor: design.border,
    },
    activeLine: {
      backgroundColor: design.ring,
    },
    gripZone: {
      width: TOUCH_WIDTH,
      height: GRIP_ZONE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // The ring in the color of the page lifts it off the line.
    grip: {
      width: GRIP_WIDTH,
      height: GRIP_HEIGHT,
      borderRadius: GRIP_WIDTH / 2,
      backgroundColor: design.emptyControl,
      boxShadow: `0 0 0 4px ${design.background}`,
    },
    pointedGrip: {
      backgroundColor: design.mutedForeground,
    },
    activeGrip: {
      backgroundColor: design.primaryInk,
    },
    focusedGrip: {
      boxShadow: `0 0 0 2px ${design.background}, 0 0 0 4px ${design.focusRing}`,
    },
  })

  return looks
}

prepareLooks(describeLooks)
