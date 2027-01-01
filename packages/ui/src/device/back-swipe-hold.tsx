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

// Far more than a finger ever drags, to both sides. An inset takes no room.
const ROOM_EACH_WAY = 50_000
const SCROLL_ROOM = { left: ROOM_EACH_WAY, right: ROOM_EACH_WAY }

// An iPhone goes back when a finger moves right anywhere on a screen, and takes
// the touch from a control. It waits for a row that can scroll sideways, so this
// puts the control in such a row. The row does scroll under the finger, and the
// control is moved back by as much, so it is seen to stand still.
//
// The row must take the room the control takes by itself, no more. So its width
// comes from the control, and nothing here is measured.
export function BackSwipeHold({
  disabled = false,
  style,
  children,
}: BackSwipeHoldProps) {
  const [scrolled] = useState(function createScrolled() {
    return new Animated.Value(0)
  })

  if (Platform.OS != 'ios') {
    return children
  }

  const followRow = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrolled } } }],
    { useNativeDriver: canUseNativeDriver() },
  )

  return (
    <Animated.ScrollView
      horizontal
      contentContainerStyle={styles.content}
      contentInset={SCROLL_ROOM}
      scrollEnabled={disabled == false}
      scrollEventThrottle={1}
      showsHorizontalScrollIndicator={false}
      style={[styles.holder, style == null && styles.ownRoom, style]}
      onScroll={followRow}
    >
      <Animated.View
        style={[
          // A control with a style shares its line with others, and fills the
          // width that is left. That only works inside a row.
          style != null && styles.sharedLine,
          { transform: [{ translateX: scrolled }] },
        ]}
      >
        {children}
      </Animated.View>
    </Animated.ScrollView>
  )
}

const styles = StyleSheet.create({
  holder: {
    overflow: 'visible',
  },
  // Only for a control without a style: "flexGrow: 0" would win over the
  // "flex: 1" of one that fills its line.
  ownRoom: {
    flexGrow: 0,
    flexShrink: 0,
  },
  sharedLine: {
    flexDirection: 'row',
  },
  // The iPhone only counts a row that is wider inside than outside. The point of
  // padding makes it so, and the margin takes that point back from the layout.
  content: {
    flexDirection: 'column',
    flexGrow: 1,
    paddingEnd: 1,
    marginEnd: -1,
  },
})
