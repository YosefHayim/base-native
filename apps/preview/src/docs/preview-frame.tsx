import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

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
    minHeight: 320,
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
    maxWidth: 880,
    minHeight: 480,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 28,
    backgroundColor: theme.background,
  },
})
