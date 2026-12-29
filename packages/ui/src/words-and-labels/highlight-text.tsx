import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { splitSearchedText } from './highlight-text-rules'

export type HighlightVariant = 'marker' | 'quiet'

interface HighlightTextProps {
  text: string
  search: string | readonly string[]
  variant?: HighlightVariant
  numberOfLines?: number
  markStyle?: StyleProp<TextStyle>
  style?: StyleProp<TextStyle>
}

// The marks only change colors, never the letters' width, so a text doesn't
// move while somebody types a search.
export function HighlightText({
  text,
  search,
  variant = 'marker',
  numberOfLines,
  markStyle,
  style,
}: HighlightTextProps) {
  const looks = useLooks(describeLooks)
  const parts = splitSearchedText(text, search)
  const markLooks = { marker: looks.marker, quiet: looks.quiet }

  return (
    <Text numberOfLines={numberOfLines} style={[looks.text, style]}>
      {parts.map(function showPart(part) {
        if (part.isMarked == false) {
          return part.words
        }

        return (
          <Text key={part.start} style={[markLooks[variant], markStyle]}>
            {part.words}
          </Text>
        )
      })}
    </Text>
  )
}

// A felt-tip marker is yellow in the dark too, so its ink stays black.
const MARKER_YELLOW = '#ffe07a'
const MARKER_INK = '#1c1917'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    text: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    marker: {
      borderRadius: 3,
      backgroundColor: MARKER_YELLOW,
      color: MARKER_INK,
    },
    quiet: {
      borderRadius: 3,
      backgroundColor: design.secondaryPressed,
    },
  })

  return looks
}

prepareLooks(describeLooks)
