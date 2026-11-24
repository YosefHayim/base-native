import { theme } from 'base-native/theme'
import { createElement, type ReactNode } from 'react'

const controlFrameHeight = 420
const screenFrameWidth = 390
const screenFrameHeight = 780

interface PreviewFrameProps {
  previewPath: string
  title: string
  frame?: 'control' | 'screen'
  children: ReactNode
}

const frameChrome = {
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: theme.border,
  borderRadius: theme.radiusLarge,
  backgroundColor: theme.background,
}

const controlLook = {
  ...frameChrome,
  width: '100%',
  height: controlFrameHeight,
}

const screenLook = {
  ...frameChrome,
  width: screenFrameWidth,
  height: screenFrameHeight,
}

export function PreviewFrame({
  previewPath,
  title,
  frame = 'control',
}: PreviewFrameProps) {
  const isScreen = frame == 'screen'
  const frameLook = isScreen ? screenLook : controlLook

  return createElement('iframe', {
    src: previewPath,
    title,
    style: frameLook,
  })
}
