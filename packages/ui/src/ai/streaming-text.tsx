import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { readWordOpacity } from './streaming-text-pace'
import {
  StreamingTextBox,
  type StreamingTextProps,
  type StreamingTextSize,
  useStreamingText,
} from './streaming-text-parts'

export type { StreamingTextStatus } from './streaming-text-pace'
export type { StreamingTextSize } from './streaming-text-parts'

interface SoftWordsProps {
  words: readonly string[]
  // The seconds since each of the last words came out.
  ages: readonly number[]
  lettersLook: StyleProp<TextStyle>
}

export function StreamingText(settings: StreamingTextProps) {
  const { renderText, size = 'md', style } = settings
  const styles = useStyles(createStyles)
  const stream = useStreamingText(settings)

  return (
    <StreamingTextBox stream={stream} style={style}>
      {renderText?.(stream.shownText, stream.isArriving)}

      {renderText == null && (
        <SoftWords
          ages={stream.ages}
          lettersLook={pickLetters(size, styles)}
          words={stream.shownWords}
        />
      )}
    </StreamingTextBox>
  )
}

// The newest words are still faint.
function SoftWords({ words, ages, lettersLook }: SoftWordsProps) {
  const styles = useStyles(createStyles)
  const settledCount = Math.max(words.length - ages.length, 0)
  const settledWords = words.slice(0, settledCount).join('')
  const softWords = words.slice(settledCount)

  return (
    <Text style={[styles.words, lettersLook]}>
      {settledWords}
      {softWords.map(function showWord(word, place) {
        const inkLook = { opacity: readWordOpacity(ages[place] ?? 0) }
        const wordKey = String(settledCount + place)

        return (
          <Text key={wordKey} style={inkLook}>
            {word}
          </Text>
        )
      })}
    </Text>
  )
}

const LINE_HEIGHT_SHARE = 1.55

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      color: design.foreground,
    },
    small: {
      fontSize: design.labelSize,
      lineHeight: design.labelSize * LINE_HEIGHT_SHARE,
    },
    medium: {
      fontSize: design.bodySize,
      lineHeight: design.bodySize * LINE_HEIGHT_SHARE,
    },
    large: {
      fontSize: design.titleSize,
      lineHeight: design.titleSize * LINE_HEIGHT_SHARE,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickLetters(size: StreamingTextSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.small

    case 'md':
      return styles.medium

    case 'lg':
      return styles.large
  }
}

prepareStyles(createStyles)
