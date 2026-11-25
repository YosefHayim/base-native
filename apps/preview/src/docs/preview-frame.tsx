import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const canvasMinHeight = 320
const phoneWidth = 880
const phoneMinHeight = 480
const phoneRadius = 28

interface PreviewFrameProps {
  previewPath: string
  title: string
  frame?: 'control' | 'screen'
  children: ReactNode
}

export function PreviewFrame({
  title,
  frame = 'control',
  children,
}: PreviewFrameProps) {
  const isScreen = frame == 'screen'

  if (isScreen) {
    return (
      <View accessibilityLabel={title} style={looks.phone}>
        {children}
      </View>
    )
  }

  return (
    <View accessibilityLabel={title} style={looks.canvas}>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  canvas: {
    width: '100%',
    minHeight: canvasMinHeight,
    paddingVertical: 48,
    paddingHorizontal: 32,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    width: '100%',
    maxWidth: phoneWidth,
    minHeight: phoneMinHeight,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: phoneRadius,
    backgroundColor: theme.background,
  },
})
