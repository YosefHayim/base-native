import { useMemo } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { View } from 'react-native'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { readBlocks, switchTask } from './markdown-blocks'
import { MarkdownBlocks } from './markdown-parts'
import { type MarkdownSize, SharedReading } from './markdown-reading'

export type { MarkdownSize } from './markdown-reading'

interface MarkdownWords {
  copyCode: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    markdown: MarkdownWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  copyCode: 'Copy code',
}

interface MarkdownProps {
  text: string
  streaming?: boolean
  onTextChange?: (text: string) => void
  onLinkPress?: (link: string) => void
  onCopy?: (code: string) => void | Promise<void>
  size?: MarkdownSize
  words?: SomeWords<MarkdownWords>
  style?: StyleProp<ViewStyle>
}

export function Markdown({
  text,
  streaming: isStreaming = false,
  onTextChange,
  onLinkPress,
  onCopy,
  size = 'md',
  words: passedWords,
  style,
}: MarkdownProps) {
  const words = useWords('markdown', englishWords, passedWords)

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
        copyLabel: words.copyCode,
        copiedLabel: words.copied,
        copying: describeCopying(onCopy),
        onLinkPress,
        // Text that is still arriving would undo the tick.
        canChangeTasks: onTextChange != null && isStreaming == false,
        changeTask,
      }
    },
    [
      size,
      words.copyCode,
      words.copied,
      onCopy,
      onLinkPress,
      onTextChange,
      isStreaming,
      text,
    ],
  )

  return (
    <SharedReading value={reading}>
      <View aria-busy={isStreaming} style={style}>
        <MarkdownBlocks blocks={blocks} isStillWriting={isStreaming} />
      </View>
    </SharedReading>
  )
}

function describeCopying(onCopy: MarkdownProps['onCopy']) {
  if (onCopy == null) {
    return {}
  }

  return { onCopy }
}
