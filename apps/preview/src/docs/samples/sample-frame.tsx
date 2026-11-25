import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface SampleFrameProps {
  children: ReactNode
}

export function SampleFrame({ children }: SampleFrameProps) {
  return (
    <View pointerEvents="none" style={looks.frame}>
      {children}
    </View>
  )
}

const sampleFrameHeight = 168

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    height: sampleFrameHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.accent,
  },
})
