import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { pickSheetEnd } from './map-stops-times'

interface MapStopsSheetProps {
  // Of the whole map.
  height: number
  open: boolean
  onOpenChange: (open: boolean) => void
  header: ReactNode
  renderList: (maxHeight: number) => ReactNode
  showLabel: string
  hideLabel: string
}

interface SheetDrag {
  pageY: number
  startShift: number
  movedDown: number
}

const SHEET_HEADER_HEIGHT = 84
const OPEN_SHARE = 0.62

export function readCoveredBottom(height: number, isOpen: boolean): number {
  if (isOpen) {
    return Math.round(height * OPEN_SHARE)
  }

  return SHEET_HEADER_HEIGHT
}

export function MapStopsSheet({
  height,
  open,
  onOpenChange,
  header,
  renderList,
  showLabel,
  hideLabel,
}: MapStopsSheetProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [listHeight, setListHeight] = useState(Number.POSITIVE_INFINITY)
  const [isListShown, setIsListShown] = useState(open)
  const drag = useRef<SheetDrag | null>(null)

  // The map stays in sight above the open sheet.
  const highestSheet = readCoveredBottom(height, true)
  const mostListHeight = highestSheet - SHEET_HEADER_HEIGHT - LIST_ROOM_BELOW
  const closedShift = highestSheet - SHEET_HEADER_HEIGHT
  // A short list needs less of the sheet. Until it is measured, it is long.
  const openShift = Math.max(mostListHeight - listHeight, 0)

  const shift = useAnimatedValue(pickRest())

  function pickRest() {
    if (open) {
      return openShift
    }

    return closedShift
  }

  const rest = pickRest()

  // The list has to be there before the sheet has risen.
  if (open && isListShown == false) {
    setIsListShown(true)
  }

  useEffect(
    function goToRest() {
      if (isMotionReduced) {
        shift.setValue(rest)
        return
      }

      const move = Animated.spring(shift, {
        toValue: rest,
        stiffness: 320,
        damping: 34,
        mass: 0.9,
        useNativeDriver: canUseNativeDriver(),
      })

      move.start(function hideClosedList({ finished }) {
        if (finished && open == false) {
          setIsListShown(false)
        }
      })
    },
    [isMotionReduced, open, rest, shift],
  )

  function toggle() {
    onOpenChange(open == false)
  }

  function startDrag(event: GestureResponderEvent) {
    const { pageY } = event.nativeEvent

    drag.current = { pageY, startShift: rest, movedDown: 0 }
    setIsListShown(true)

    shift.stopAnimation(function rememberShift(startShift) {
      drag.current = { pageY, startShift, movedDown: 0 }
    })

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedDown = event.nativeEvent.pageY - drag.current.pageY
    const nextShift = drag.current.startShift + movedDown

    drag.current.movedDown = movedDown
    shift.setValue(Math.min(Math.max(nextShift, openShift), closedShift))
  }

  function letGo() {
    if (drag.current == null) {
      return
    }

    const { movedDown, startShift } = drag.current

    drag.current = null

    const nextOpen = pickSheetEnd({
      open,
      movedDown,
      shift: startShift + movedDown,
      openShift,
      closedShift,
    })

    if (nextOpen != open) {
      onOpenChange(nextOpen)
      return
    }

    Animated.spring(shift, {
      toValue: rest,
      stiffness: 320,
      damping: 34,
      mass: 0.9,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    event.preventDefault()
    toggle()
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      toggle()
    }
  }

  function rememberListHeight(event: LayoutChangeEvent) {
    setListHeight(event.nativeEvent.layout.height)
  }

  const webClicks = { onClick: handleWebClick }
  let handleLabel = showLabel

  if (open) {
    handleLabel = hideLabel
  }

  return (
    <Animated.View
      style={[
        looks.sheet,
        { height: highestSheet, transform: [{ translateY: shift }] },
      ]}
    >
      <View
        onResponderGrant={startDrag}
        onResponderMove={followFinger}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={takeTouch}
        style={looks.header}
      >
        <View
          accessibilityActions={[{ name: 'activate', label: handleLabel }]}
          accessibilityLabel={handleLabel}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessible={true}
          aria-expanded={open}
          onAccessibilityAction={toggle}
          onKeyDown={handleKeyDown}
          style={looks.handle}
          tabIndex={0}
          {...(Platform.OS == 'web' && webClicks)}
        >
          <View style={looks.handleBar} />
        </View>

        <View accessibilityLiveRegion="polite" style={looks.words}>
          {header}
        </View>
      </View>

      {isListShown && (open || isMotionReduced == false) && (
        <View onLayout={rememberListHeight} style={looks.list}>
          {renderList(mostListHeight)}
        </View>
      )}
    </Animated.View>
  )
}

const LIST_ROOM_BELOW = 12

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    sheet: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      borderTopStartRadius: design.radiusPanel + 6,
      borderTopEndRadius: design.radiusPanel + 6,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: '0 -6px 24px rgba(0, 0, 0, 0.14)',
    },
    header: {
      height: SHEET_HEADER_HEIGHT,
      paddingHorizontal: 14,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    handle: {
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      ...drawInsideRing(11),
    },
    handleBar: {
      width: 36,
      height: 5,
      borderRadius: 3,
      backgroundColor: design.switchTrack,
    },
    words: {
      flex: 1,
      justifyContent: 'center',
      paddingBottom: 8,
    },
    list: {
      paddingHorizontal: 6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
