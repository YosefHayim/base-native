import { theme } from 'base-native/theme'
import { createElement, type ReactNode } from 'react'

const frameHeight = 420

interface PreviewFrameProps {
  previewPath: string
  title: string
  children: ReactNode
}

export function PreviewFrame(frame: PreviewFrameProps) {
  return createElement('iframe', {
    src: frame.previewPath,
    title: frame.title,
    style: {
      width: '100%',
      height: frameHeight,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.background,
    },
  })
}
