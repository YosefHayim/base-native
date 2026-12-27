import { design } from 'base-native/design'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const canvasPadding = 24

interface PreviewCanvasProps {
  children: ReactNode
}

export function PreviewCanvas({ children }: PreviewCanvasProps) {
  return <View style={looks.canvas}>{children}</View>
}

const looks = StyleSheet.create({
  canvas: {
    flex: 1,
    padding: canvasPadding,
    backgroundColor: design.background,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
})
