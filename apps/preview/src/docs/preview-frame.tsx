import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const controlFrameHeight = 420
const screenFrameWidth = 390
const screenFrameHeight = 780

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
  const frameLook = isScreen ? [looks.control, looks.screen] : looks.control

  return (
    <View accessibilityLabel={title} style={frameLook}>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  control: {
    minHeight: controlFrameHeight,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 12,
  },
  screen: {
    width: screenFrameWidth,
    minHeight: screenFrameHeight,
    alignSelf: 'center',
  },
})
