import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import { Text } from '../words-and-labels/text/text'
import { type ArticleWords, useArticleWords } from './article-screen/words'

export interface NextArticle {
  title: string
  line?: string
  picture?: ReactNode
  onOpen: () => void
}

interface NextArticleProps {
  // Without it, nothing is shown.
  next?: NextArticle | undefined
  words?: Partial<ArticleWords> | undefined
  style?: StyleProp<ViewStyle>
}

// "Read next", at the end of the text.
export function NextArticle({
  next,
  words: passedWords,
  style,
}: NextArticleProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useArticleWords(passedWords)
  const isRightToLeft = useRightToLeft()

  if (next == null) {
    return null
  }

  let nextArrow: IconName = 'chevron-right'

  if (isRightToLeft) {
    nextArrow = 'chevron-left'
  }

  function pickNextLook({ pressed }: PressableStateCallbackType) {
    return [styles.next, pressed && styles.pressed, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={pickNextLook}
      onPress={next.onOpen}
    >
      <Text style={styles.label}>{words.next}</Text>

      <View style={styles.row}>
        <View style={styles.words}>
          <Text style={styles.title}>{next.title}</Text>
          {next.line != null && <Text style={styles.line}>{next.line}</Text>}
        </View>

        {next.picture != null && (
          <View style={styles.picture}>{next.picture}</View>
        )}

        <Icon
          color={design.mutedForeground}
          height={20}
          name={nextArrow}
          width={20}
        />
      </View>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    next: {
      gap: 8,
      marginTop: 48,
      paddingTop: 20,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    label: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    words: {
      flex: 1,
      gap: 4,
    },
    title: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    picture: {
      overflow: 'hidden',
      width: 72,
      height: 72,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
