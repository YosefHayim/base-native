import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

export interface BenchBoxProps {
  children: ReactNode
}

export function WideBench({ children }: BenchBoxProps) {
  return <View style={styles.wideBench}>{children}</View>
}

export function StickyTabs({ children }: BenchBoxProps) {
  return <View>{children}</View>
}

export function StickyStage({ children }: BenchBoxProps) {
  return <View>{children}</View>
}

const styles = StyleSheet.create({
  wideBench: {
    flexDirection: 'row',
    gap: 16,
  },
})
