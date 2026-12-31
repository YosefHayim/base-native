import { type ReactNode, useState } from 'react'
import {
  Animated,
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from './native-driver'

interface BackSwipeHoldProps {
  disabled?: boolean | undefined
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

// Far more than a finger ever drags, to both sides.
const ROOM_EACH_WAY = 50_000

// An iPhone goes back when a finger moves right anywhere on a screen, and takes
// the touch from a control. It waits for a row that can scroll sideways, so this
// puts the control in such a row. The row does scroll under the finger, and the
// control is moved back by as much, so it is seen to stand still.
export function BackSwipeHold({
  disabled = false,
  style,
  children,
}: BackSwipeHoldProps) {
  const [width, setWidth] = useState<number | null>(null)
  const [scrolled] = useState(function createScrolled() {
    return new Animated.Value(ROOM_EACH_WAY)
  })

  if (Platform.OS != 'ios') {
    return children
  }

  let controlSize: ViewStyle = styles.fullWidth
  let contentSize: ViewStyle = styles.fullWidth
  let start = 0
  let movedBack: Animated.AnimatedSubtraction | number = 0

  if (width != null) {
    controlSize = { width }
    contentSize = {
      width: width + ROOM_EACH_WAY * 2,
      paddingStart: ROOM_EACH_WAY,
    }
    start = ROOM_EACH_WAY
    movedBack = Animated.subtract(scrolled, ROOM_EACH_WAY)
  }

  const followRow = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrolled } } }],
    { useNativeDriver: canUseNativeDriver() },
  )

  return (
    <Animated.ScrollView
      horizontal
      contentContainerStyle={contentSize}
      contentOffset={{ x: start, y: 0 }}
      scrollEnabled={disabled == false}
      scrollEventThrottle={1}
      showsHorizontalScrollIndicator={false}
      style={[styles.holder, style]}
      onLayout={function measureRow(event) {
        setWidth(event.nativeEvent.layout.width)
      }}
      onScroll={followRow}
    >
      <Animated.View
        style={[controlSize, { transform: [{ translateX: movedBack }] }]}
      >
        {children}
      </Animated.View>
    </Animated.ScrollView>
  )
}

const styles = StyleSheet.create({
  holder: {
    flexGrow: 0,
    flexShrink: 0,
    overflow: 'visible',
  },
  fullWidth: {
    width: '100%',
  },
})
