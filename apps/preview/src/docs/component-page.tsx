import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { PreviewFrame } from './preview-frame'

const pageMaxWidth = 1040
const headingMaxWidth = 640

interface ComponentPageProps {
  title: string
  description: string
  previewPath: string
  frame?: 'control' | 'screen'
  children: ReactNode
}

export function ComponentPage({
  title,
  description,
  previewPath,
  frame = 'control',
  children,
}: ComponentPageProps) {
  const isScreen = frame == 'screen'
  const slotLook = isScreen ? looks.screenSlot : undefined

  return (
    <View style={looks.page}>
      <View style={looks.heading}>
        <Text style={looks.title}>{title}</Text>
        <Text style={looks.description}>{description}</Text>
      </View>
      <View style={slotLook}>
        <PreviewFrame frame={frame} previewPath={previewPath} title={title}>
          {children}
        </PreviewFrame>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    gap: 28,
  },
  heading: {
    gap: 8,
    maxWidth: headingMaxWidth,
  },
  screenSlot: {
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingVertical: 32,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
})
