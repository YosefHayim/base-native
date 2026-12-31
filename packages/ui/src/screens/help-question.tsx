// One question of the help list, which opens onto its answer.
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon/icon'
import { Entrance } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import type { HelpWords } from './help-screen/words'
import { findSentence, type HelpQuestion, markFoundWords } from './help-search'

interface QuestionProps {
  question: HelpQuestion
  search: string
  isOpen: boolean
  isHelpful: boolean
  isUnhelpful: boolean
  words: HelpWords
  onPress: (questionId: string) => void
  onRate: (questionId: string, didHelp: boolean) => void
  style?: StyleProp<ViewStyle>
}

export function Question({
  question,
  search,
  isOpen,
  isHelpful,
  isUnhelpful,
  words,
  onPress,
  onRate,
  style,
}: QuestionProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const foundSentence = findSentence(question, search)
  const isRated = isHelpful || isUnhelpful
  let searchInQuestion = search

  // An open question is there to be read, so nothing in it steps back.
  if (isOpen) {
    searchInQuestion = ''
  }

  let signName: 'chevron-down' | 'chevron-up' = 'chevron-down'
  // Said as one sentence, because the found words cut the text into pieces.
  let spokenQuestion = question.question

  if (foundSentence != null) {
    spokenQuestion = `${question.question} ${foundSentence}`
  }

  if (isOpen) {
    signName = 'chevron-up'
    spokenQuestion = question.question
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.row, pressed && styles.pressed]
  }

  return (
    <View style={[styles.question, style]}>
      <Pressable
        accessibilityLabel={spokenQuestion}
        accessibilityRole="button"
        aria-expanded={isOpen}
        style={pickRowLook}
        onPress={function pressRow() {
          onPress(question.id)
        }}
      >
        <View style={styles.rowWords}>
          <FoundText
            isStrong={isOpen}
            search={searchInQuestion}
            text={question.question}
          />

          {foundSentence != null && isOpen == false && (
            <FoundText isQuiet={true} search={search} text={foundSentence} />
          )}
        </View>

        <Icon
          color={design.mutedForeground}
          height={18}
          name={signName}
          width={18}
        />
      </Pressable>

      {isOpen && (
        <Entrance preset="fade" style={styles.opened}>
          <Text selectable={true} style={styles.answer}>
            {question.answer}
          </Text>

          <View accessibilityLiveRegion="polite" style={styles.rating}>
            {isRated == false && (
              <>
                <Text style={styles.ratingWords}>{words.didItHelp}</Text>
                <RateButton
                  label={words.yes}
                  onPress={function sayYes() {
                    onRate(question.id, true)
                  }}
                />
                <RateButton
                  label={words.no}
                  onPress={function sayNo() {
                    onRate(question.id, false)
                  }}
                />
              </>
            )}

            {isHelpful && (
              <Text style={styles.ratingWords}>{words.helped}</Text>
            )}
            {isUnhelpful && (
              <Text style={styles.ratingWords}>{words.didNotHelp}</Text>
            )}
          </View>
        </Entrance>
      )}
    </View>
  )
}

interface FoundTextProps {
  text: string
  search: string
  isStrong?: boolean
  isQuiet?: boolean
  style?: StyleProp<ViewStyle>
}

// The words someone looked for stand out, and the rest steps back.
function FoundText({
  text,
  search,
  isStrong = false,
  isQuiet = false,
  style,
}: FoundTextProps) {
  const styles = useStyles(createStyles)
  const parts = markFoundWords(text, search)

  const hasFoundWords = parts.some(function isFound(part) {
    return part.isFound
  })

  return (
    <Text
      style={[
        styles.questionWords,
        isStrong && styles.questionOpen,
        isQuiet && styles.sentence,
        hasFoundWords && styles.stepsBack,
        style,
      ]}
    >
      {parts.map(function showPart(part) {
        return (
          <Text key={part.start} style={part.isFound && styles.found}>
            {part.text}
          </Text>
        )
      })}
    </Text>
  )
}

interface RateButtonProps {
  label: string
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

function RateButton({ label, onPress, style }: RateButtonProps) {
  const styles = useStyles(createStyles)

  function pickRateLook({ pressed }: PressableStateCallbackType) {
    return [styles.rate, pressed && styles.pressed, style]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickRateLook}
      onPress={onPress}
    >
      <Text style={styles.rateWords}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    question: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    row: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingVertical: 16,
    },
    rowWords: {
      flex: 1,
      gap: 4,
    },
    questionWords: {
      color: design.foreground,
      fontSize: 17,
      lineHeight: 24,
    },
    questionOpen: {
      fontWeight: '600',
    },
    sentence: {
      fontSize: 14,
      lineHeight: 20,
    },
    stepsBack: {
      color: design.mutedForeground,
    },
    found: {
      color: design.foreground,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.6,
    },
    opened: {
      gap: 8,
      paddingBottom: 12,
    },
    answer: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 25,
    },
    rating: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
    },
    ratingWords: {
      marginEnd: 8,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    rate: {
      minWidth: 52,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rateWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
