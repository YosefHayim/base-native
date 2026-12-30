import {
  type GestureResponderEvent,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewProps,
} from 'react-native'

interface Finger {
  across: number
  down: number
}

// Where the finger is, counted from the corner of the control. On an iPhone the
// finger lands on the row above the control, whose corner moves as it scrolls.
export function readFingerOnControl(
  event: GestureResponderEvent,
  control: ViewInstance | null,
  tellFinger: (finger: Finger) => void,
) {
  const { locationX, locationY, pageX, pageY } = event.nativeEvent

  if (Platform.OS != 'ios') {
    tellFinger({ across: locationX, down: locationY })
    return
  }

  control?.measureInWindow(function countFromCorner(left, top) {
    tellFinger({ across: pageX - left, down: pageY - top })
  })
}

// Far more than a finger ever drags, to both sides.
const ROOM_EACH_WAY = 50_000

// An iPhone goes back when a finger moves right anywhere on a screen, and takes
// the touch from a control. A row that can scroll sideways gets the finger
// first, so this is an empty row that can move both ways. Lay it over
// everything a finger drags to the side, and give it the control's touch
// handlers: React Native doesn't let a row scroll inside a view that holds the
// finger, so the finger has to be held inside the row.
export function BackSwipeHolder(touches: ViewProps) {
  if (Platform.OS != 'ios') {
    return null
  }

  return (
    <ScrollView
      aria-hidden
      horizontal
      contentOffset={{ x: ROOM_EACH_WAY, y: 0 }}
      showsHorizontalScrollIndicator={false}
      style={StyleSheet.absoluteFill}
      contentContainerStyle={styles.roomBothWays}
    >
      <View {...touches} style={styles.touchArea} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  roomBothWays: {
    width: ROOM_EACH_WAY * 2,
  },
  touchArea: {
    flex: 1,
  },
})
