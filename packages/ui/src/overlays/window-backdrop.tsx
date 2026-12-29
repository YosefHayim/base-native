import {
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

interface WindowBackdropProps {
  onPress: (event: GestureResponderEvent) => void
  style?: StyleProp<ViewStyle>
}

// For a mouse and a finger. A keyboard and a screen reader have the buttons in
// the window and Escape, and would only find an unnamed button here.
export function WindowBackdrop({ onPress, style }: WindowBackdropProps) {
  return (
    <Pressable
      accessible={false}
      aria-hidden
      focusable={false}
      style={style}
      tabIndex={-1}
      onPress={onPress}
    />
  )
}
