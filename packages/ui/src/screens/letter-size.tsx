import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import { LETTER_LOOKS, READING_LETTERS } from './article-letters'
import {
  type ArticleLetterSize,
  type ArticleWords,
  useArticleWords,
} from './article-screen/words'

interface LetterSizeButtonProps {
  open: boolean
  onPress: () => void
  words?: Partial<ArticleWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The small and large A in the bar. A press shows the sizes.
export function LetterSizeButton({
  open,
  onPress,
  words: passedWords,
  style,
}: LetterSizeButtonProps) {
  const styles = useStyles(createStyles)
  const words = useArticleWords(passedWords)

  return (
    <Pressable
      accessibilityLabel={words.letterSize}
      accessibilityRole="button"
      aria-expanded={open}
      style={[styles.sizeButton, style]}
      onPress={onPress}
    >
      <Text allowFontScaling={false} style={styles.sizeButtonSmall}>
        A
      </Text>
      <Text allowFontScaling={false} style={styles.sizeButtonLarge}>
        A
      </Text>
    </Pressable>
  )
}

const LETTER_SIZE_ORDER = ['small', 'normal', 'large', 'huge'] as const

interface LetterSizeProps {
  chosen: ArticleLetterSize
  onChoose: (letterSize: ArticleLetterSize) => void
  words?: Partial<ArticleWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Each letter stands there in the size it gives, so nobody has to try them all.
export function LetterSize({
  chosen,
  onChoose,
  words: passedWords,
  style,
}: LetterSizeProps) {
  const styles = useStyles(createStyles)
  const words = useArticleWords(passedWords)

  return (
    <Entrance preset="fade" style={[styles.sizes, style]}>
      <View accessibilityRole="radiogroup" style={styles.sizesInside}>
        {LETTER_SIZE_ORDER.map(function showSize(letterSize) {
          const isChosen = letterSize == chosen

          return (
            <Pressable
              accessibilityLabel={words.letterSizes[letterSize]}
              accessibilityRole="radio"
              aria-checked={isChosen}
              key={letterSize}
              style={styles.size}
              onPress={function choose() {
                onChoose(letterSize)
              }}
            >
              <Text
                style={[
                  styles.sizeLetter,
                  LETTER_LOOKS[letterSize],
                  isChosen && styles.sizeLetterChosen,
                ]}
              >
                A
              </Text>
              <View
                style={[styles.sizeLine, isChosen && styles.sizeLineChosen]}
              />
            </Pressable>
          )
        })}
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    sizeButton: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'center',
      gap: 1,
      paddingTop: 9,
    },
    sizeButtonSmall: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    sizeButtonLarge: {
      color: design.foreground,
      fontSize: 21,
      fontWeight: '600',
    },
    sizes: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderBottomWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    sizesInside: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      flexDirection: 'row',
      paddingHorizontal: 24,
    },
    size: {
      flex: 1,
      height: 72,
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
    },
    sizeLetter: {
      color: design.mutedForeground,
      fontFamily: READING_LETTERS,
    },
    sizeLetterChosen: {
      color: design.foreground,
    },
    sizeLine: {
      width: 28,
      height: 2,
      backgroundColor: design.transparent,
    },
    sizeLineChosen: {
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
