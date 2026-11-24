import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

interface AspectRatioProps {
  ratio?: number
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

// Width gives the ratio a side to measure. Overflow keeps children inside.
const looks = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
})

export function AspectRatio({
  ratio = 1,
  children,
  style,
}: AspectRatioProps) {
  const ratioLook = StyleSheet.create({
    plate: {
      aspectRatio: ratio,
    },
  })

  return (
    <View style={[looks.frame, ratioLook.plate, style]}>
      {children}
    </View>
  )
}
