import type { ReactNode } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

interface WhenNearProps {
  // Holds the room until the scene is there, so nothing moves.
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// A phone app only mounts what it shows, so there it draws at once.
export function WhenNear({ style, children }: WhenNearProps) {
  return <View style={style}>{children}</View>
}
