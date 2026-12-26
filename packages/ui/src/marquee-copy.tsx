import type { ReactNode } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

export interface MarqueeCopyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MarqueeCopy({ children, style }: MarqueeCopyProps) {
  return (
    <View aria-hidden style={style}>
      {children}
    </View>
  )
}
