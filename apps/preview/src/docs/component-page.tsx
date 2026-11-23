import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { PreviewFrame } from './preview-frame'

interface ComponentPageProps {
  title: string
  description: string
  previewPath: string
  children: ReactNode
}

export function ComponentPage({
  title,
  description,
  previewPath,
  children,
}: ComponentPageProps) {
  return (
    <View style={looks.page}>
      <Text style={looks.title}>{title}</Text>
      <Text style={looks.description}>{description}</Text>
      <PreviewFrame previewPath={previewPath} title={title}>
        {children}
      </PreviewFrame>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    gap: 16,
    maxWidth: 720,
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
