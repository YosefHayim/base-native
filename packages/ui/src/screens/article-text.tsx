import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { LETTER_LOOKS, READING_LETTERS } from './article-letters'
import type { ArticleLetterSize } from './article-screen/words'

export type ArticlePart =
  | { kind: 'paragraph' | 'heading' | 'quote'; text: string }
  | { kind: 'picture'; picture: ReactNode; line?: string }

interface ArticleTextProps {
  parts: readonly ArticlePart[]
  letterSize?: ArticleLetterSize
  // Hands over each part, so the page can find its place again.
  keepPart?: (partId: string, partView: ViewInstance | null) => void
  style?: StyleProp<ViewStyle>
}

// The paragraphs, headings, quotes and pictures.
export function ArticleText({
  parts,
  letterSize = 'normal',
  keepPart,
  style,
}: ArticleTextProps) {
  const styles = useStyles(createStyles)

  if (parts.length == 0) {
    return null
  }

  return (
    <View style={[styles.parts, style]}>
      {parts.map(function showPart(part, partNumber) {
        const partId = `${partNumber}`

        return (
          <View
            key={partId}
            ref={function handOver(partView) {
              keepPart?.(partId, partView)
            }}
          >
            <Part letterSize={letterSize} part={part} />
          </View>
        )
      })}
    </View>
  )
}

interface PartProps {
  part: ArticlePart
  letterSize: ArticleLetterSize
  style?: StyleProp<ViewStyle>
}

function Part({ part, letterSize, style }: PartProps) {
  const styles = useStyles(createStyles)

  switch (part.kind) {
    case 'paragraph':
      return (
        <Text
          selectable={true}
          style={[styles.paragraph, LETTER_LOOKS[letterSize], style]}
        >
          {part.text}
        </Text>
      )

    case 'heading':
      return (
        <Text accessibilityRole="header" style={[styles.heading, style]}>
          {part.text}
        </Text>
      )

    case 'quote':
      return <Text style={[styles.quote, style]}>{part.text}</Text>

    case 'picture':
      return (
        <View style={[styles.pictureInside, style]}>
          {part.picture}
          {part.line != null && (
            <Text style={styles.pictureLine}>{part.line}</Text>
          )}
        </View>
      )
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    parts: {
      gap: 22,
      marginTop: 28,
    },
    paragraph: {
      color: design.foreground,
      fontFamily: READING_LETTERS,
    },
    heading: {
      marginTop: 14,
      color: design.foreground,
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 28,
    },
    quote: {
      paddingVertical: 14,
      color: design.foreground,
      fontFamily: READING_LETTERS,
      fontSize: 27,
      fontStyle: 'italic',
      letterSpacing: -0.4,
      lineHeight: 36,
    },
    pictureInside: {
      gap: 10,
    },
    pictureLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
