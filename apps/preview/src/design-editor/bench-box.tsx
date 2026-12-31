import type { ReactNode } from 'react'
import { View } from 'react-native'

export interface BenchBoxProps {
  children: ReactNode
}

export function WideBench({ children }: BenchBoxProps) {
  return <View style={{ flexDirection: 'row', gap: 16 }}>{children}</View>
}

export function StickyTabs({ children }: BenchBoxProps) {
  return <View>{children}</View>
}

export function StickyStage({ children }: BenchBoxProps) {
  return <View>{children}</View>
}
