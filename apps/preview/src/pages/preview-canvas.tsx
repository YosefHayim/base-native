import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface PreviewCanvasProps {
  children: ReactNode
}

export function PreviewCanvas({ children }: PreviewCanvasProps) {
  return <View style={looks.canvas}>{children}</View>
}

const looks = StyleSheet.create({
  canvas: {
    flex: 1,
    padding: 24,
    backgroundColor: theme.background,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
})
