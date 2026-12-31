import { createContext, useContext } from 'react'
import { Platform } from 'react-native'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'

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

export const SharedReading = createContext<MarkdownReading>({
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
  const design = useDesign()
  const { size } = useContext(SharedReading)

  return pickLetterSize(size, design)
}

function pickLetterSize(size: MarkdownSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.labelSize

    case 'md':
      return design.bodySize

    case 'lg':
      return design.titleSize
  }
}

export const CODE_FONT = Platform.select({
  web: 'ui-monospace, Menlo, Consolas, monospace',
  ios: 'Menlo',
  default: 'monospace',
})
