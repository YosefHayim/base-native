import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface StageBoxProps {
  children: ReactNode
}

export function RoundedFrame({ children }: StageBoxProps) {
  return <View style={looks.frame}>{children}</View>
}

export function StickyDrawing({ children }: StageBoxProps) {
  return children
}

const looks = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
})
