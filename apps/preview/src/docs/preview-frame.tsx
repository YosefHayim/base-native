import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const frameHeight = 420

interface PreviewFrameProps {
  previewPath: string
  title: string
  children: ReactNode
}

export function PreviewFrame(frame: PreviewFrameProps) {
  return (
    <View accessibilityLabel={frame.title} style={looks.frame}>
      {frame.children}
    </View>
  )
}

const looks = StyleSheet.create({
  frame: {
    minHeight: frameHeight,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 12,
  },
})
