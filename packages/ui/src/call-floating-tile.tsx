import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'

import {
  findNearestCorner,
  moveCornerWithKey,
  pickNextCorner,
  placeInCorner,
  type TileCorner,
  type TilePlace,
  type TileRoom,
} from './call-rules'
import { pickPhoneDirection } from './moving-number'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so the page doesn't scroll while the tile moves.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface KeyDownEvent {
  nativeEvent: { key: string }
  preventDefault: () => void
}

interface CallFloatingTileProps {
  children: ReactNode
  label: string
  // What a screen reader calls going to the next corner.
  moveLabel: string
  place: TileRoom
  corner: TileCorner
  onCornerChange: (corner: TileCorner) => void
  // Without it, a press goes to the next corner.
  onPress?: (() => void) | undefined
  // Milliseconds, so the large call can fly into its place first.
  arrivesAfter?: number
}

// A small window that is dragged into any corner, or sent there with the arrows.
export function CallFloatingTile({
  children,
  label,
  moveLabel,
  place,
  corner,
  onCornerChange,
  onPress,
  arrivesAfter = 0,
}: CallFloatingTileProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const goal = placeInCorner(corner, place)
  const { x: goalX, y: goalY } = goal

  const [position] = useState(function createPosition() {
    return new Animated.ValueXY(goal)
  })
  const touch = useRef({ firstX: 0, firstY: 0, startX: goalX, startY: goalY })
  const current = useRef(goal)
  const wasDragged = useRef(false)
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(0)
  })
  let direction: 'ltr' | 'rtl' = 'ltr'

  if (isRightToLeft) {
    direction = 'rtl'
  }

  useEffect(
    function goToCorner() {
      current.current = { x: goalX, y: goalY }
      settle(position, current.current, isMotionReduced)
    },
    [goalX, goalY, isMotionReduced, position],
  )

  useEffect(
    function arrive() {
      Animated.timing(opacity, {
        toValue: 1,
        delay: pickMotionMilliseconds(isMotionReduced, arrivesAfter),
        duration: pickMotionMilliseconds(isMotionReduced, ARRIVE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [arrivesAfter, isMotionReduced, opacity],
  )

  // A browser also sends a click once a drag ends.
  function press() {
    if (wasDragged.current) {
      wasDragged.current = false
      return
    }

    if (onPress != null) {
      onPress()
      return
    }

    goToNextCorner()
  }

  function rememberFirstTouch({ nativeEvent }: GestureResponderEvent) {
    wasDragged.current = false
    touch.current = {
      firstX: nativeEvent.pageX,
      firstY: nativeEvent.pageY,
      startX: current.current.x,
      startY: current.current.y,
    }

    return false
  }

  function isDragged({ nativeEvent }: GestureResponderEvent) {
    const distance = Math.hypot(
      nativeEvent.pageX - touch.current.firstX,
      nativeEvent.pageY - touch.current.firstY,
    )

    return distance >= DRAG_SLOP
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    const { firstX, firstY, startX, startY } = touch.current
    const x = startX + nativeEvent.pageX - firstX
    const y = startY + nativeEvent.pageY - firstY

    current.current = { x, y }
    position.setValue({ x, y })
  }

  function letGo() {
    wasDragged.current = true

    const nextCorner = findNearestCorner(current.current, place)

    current.current = placeInCorner(nextCorner, place)
    settle(position, current.current, isMotionReduced)
    onCornerChange(nextCorner)
  }

  function goToNextCorner() {
    onCornerChange(pickNextCorner(corner))
  }

  function followKeys(event: KeyDownEvent) {
    const nextCorner = moveCornerWithKey(corner, event.nativeEvent.key)

    if (nextCorner != corner) {
      event.preventDefault()
      onCornerChange(nextCorner)
    }
  }

  const touches = {
    onStartShouldSetResponderCapture: rememberFirstTouch,
    onMoveShouldSetResponderCapture: isDragged,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }
  // React Native's types leave out the keys of a browser.
  const keyWatcher = { onKeyDown: followKeys }

  // Corners are measured from the left. A phone set to a right-to-left language
  // swaps left and right, so the layer keeps its sides and the inside doesn't.
  return (
    <View
      pointerEvents="box-none"
      style={[looks.layer, pickPhoneDirection('ltr')]}
    >
      <Animated.View
        style={[
          looks.tile,
          place.tile,
          { opacity, transform: position.getTranslateTransform() },
        ]}
        {...touches}
      >
        <Pressable
          accessibilityActions={[{ name: 'move', label: moveLabel }]}
          accessibilityLabel={label}
          accessibilityRole="button"
          style={looks.inside}
          onAccessibilityAction={goToNextCorner}
          onPress={press}
          {...keyWatcher}
        >
          <View style={[looks.inside, pickPhoneDirection(direction)]}>
            {children}
          </View>
        </Pressable>
      </Animated.View>
    </View>
  )
}

function settle(
  position: Animated.ValueXY,
  goal: TilePlace,
  isMotionReduced: boolean,
) {
  if (isMotionReduced) {
    position.setValue(goal)
    return
  }

  Animated.spring(position, {
    toValue: goal,
    speed: 16,
    bounciness: 5,
    useNativeDriver: canUseNativeDriver(),
  }).start()
}

function keepTouch() {
  return false
}

const DRAG_SLOP = 6
const ARRIVE_MILLISECONDS = 120

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    layer: {
      ...StyleSheet.absoluteFill,
    },
    tile: {
      position: 'absolute',
      top: 0,
      left: 0,
      borderRadius: 18,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
      touchAction: 'none',
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 10,
          blurRadius: 26,
          spreadDistance: -12,
          color: theme.scrim,
        },
      ],
    },
    inside: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 18,
      borderCurve: 'continuous',
    },
  })

  return looks
}

prepareLooks(describeLooks)
