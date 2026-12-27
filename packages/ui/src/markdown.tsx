import { useMemo } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { View } from 'react-native'

import { readBlocks, switchTask } from './markdown-blocks'
import { MarkdownBlocks } from './markdown-parts'
import { type MarkdownSize, sharedReading } from './markdown-reading'

export type { MarkdownSize } from './markdown-reading'

interface MarkdownProps {
  text: string
  streaming?: boolean
  onTextChange?: (text: string) => void
  onLinkPress?: (link: string) => void
  onCopy?: (code: string) => void | Promise<void>
  size?: MarkdownSize
  copyLabel?: string
  copiedLabel?: string
  style?: StyleProp<ViewStyle>
}

export function Markdown({
  text,
  streaming: isStreaming = false,
  onTextChange,
  onLinkPress,
  onCopy,
  size = 'md',
  copyLabel = 'Copy code',
  copiedLabel = 'Copied',
  style,
}: MarkdownProps) {
  const blocks = useMemo(
    function readText() {
      return readBlocks(text, isStreaming)
    },
    [text, isStreaming],
  )

  const reading = useMemo(
    function gatherReading() {
      function changeTask(line: number) {
        onTextChange?.(switchTask(text, line))
      }

      return {
        size,
        copyLabel,
        copiedLabel,
        copying: describeCopying(onCopy),
        onLinkPress,
        // Text that is still arriving would undo the tick.
        canChangeTasks: onTextChange != null && isStreaming == false,
        changeTask,
      }
    },
    [
      size,
      copyLabel,
      copiedLabel,
      onCopy,
      onLinkPress,
      onTextChange,
      isStreaming,
      text,
    ],
  )

  return (
    <sharedReading.Provider value={reading}>
      <View aria-busy={isStreaming} style={style}>
        <MarkdownBlocks blocks={blocks} isStillWriting={isStreaming} />
      </View>
    </sharedReading.Provider>
  )
}

function describeCopying(onCopy: MarkdownProps['onCopy']) {
  if (onCopy == null) {
    return {}
  }

  return { onCopy }
}
