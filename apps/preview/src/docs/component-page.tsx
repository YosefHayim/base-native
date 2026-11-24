import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { PreviewFrame } from './preview-frame'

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
      <Text style={looks.title}>{title}</Text>
      <Text style={looks.description}>{description}</Text>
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
    gap: 16,
    maxWidth: 720,
  },
  screenSlot: {
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
  },
})
