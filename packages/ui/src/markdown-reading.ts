import { createContext, useContext } from 'react'
import { Platform } from 'react-native'

import type { Theme } from './theme'
import { useTheme } from './theme-provider'

export type MarkdownSize = 'sm' | 'md' | 'lg'

interface MarkdownReading {
  size: MarkdownSize
  copyLabel: string
  // Without one, the button says its usual word.
  copiedLabel: string | undefined
  // Empty when the app gave no way to copy. On a phone nothing is copied then.
  copying: { onCopy?: (code: string) => void | Promise<void> }
  onLinkPress: ((link: string) => void) | undefined
  canChangeTasks: boolean
  changeTask: (line: number) => void
}

export const sharedReading = createContext<MarkdownReading>({
  size: 'md',
  copyLabel: '',
  copiedLabel: undefined,
  copying: {},
  onLinkPress: undefined,
  canChangeTasks: false,
  changeTask: ignoreTask,
})

function ignoreTask() {}

export const LINE_HEIGHT_SHARE = 1.55

export function useLetterSize(): number {
  const theme = useTheme()
  const { size } = useContext(sharedReading)

  return pickLetterSize(size, theme)
}

function pickLetterSize(size: MarkdownSize, theme: Theme): number {
  switch (size) {
    case 'sm':
      return theme.labelSize

    case 'md':
      return theme.bodySize

    case 'lg':
      return theme.titleSize
  }
}

export const CODE_FONT = Platform.select({
  web: 'ui-monospace, Menlo, Consolas, monospace',
  ios: 'Menlo',
  default: 'monospace',
})
