import { type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'
import { englishHelpScreenWords, type HelpWords } from './help-screen-words'
import {
  findQuestions,
  findSentence,
  groupByTopic,
  type HelpQuestion,
  markFoundWords,
} from './help-search'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'

export type { HelpWords } from './help-screen-words'
export type { HelpQuestion } from './help-search'

// Everything this person already tried.
export interface HelpTried {
  search: string
  readIds: string[]
  // The answers that got a No.
  unhelpfulIds: string[]
}

interface HelpScreenProps {
  questions: readonly HelpQuestion[]
  defaultSearch?: string
  words?: Partial<HelpWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onContact?: ((tried: HelpTried) => void) | undefined
  onRate?: ((questionId: string, didHelp: boolean) => void) | undefined
  onBack?: (() => void) | undefined
}

export function HelpScreen({
  questions,
  defaultSearch = '',
  words: passedWords,
  picture,
  insets = NO_INSETS,
  style,
  onContact,
  onRate,
  onBack,
}: HelpScreenProps) {
  const words = useWords('helpScreen', englishHelpScreenWords, passedWords)
  const styles = useStyles(createStyles)
  const [typed, setTyped] = useState(defaultSearch)
  // The last search that led to an answer. It stays when the field is cleared.
  const [usedSearch, setUsedSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [readIds, setReadIds] = useState<string[]>([])
  const [helpfulIds, setHelpfulIds] = useState<string[]>([])
  const [unhelpfulIds, setUnhelpfulIds] = useState<string[]>([])

  const search = typed.trim()
  const isSearching = search != ''
  const foundQuestions = findQuestions(questions, search)
  const isNothingFound = isSearching && foundQuestions.length == 0

  let searchToPassOn = usedSearch

  if (isSearching) {
    searchToPassOn = search
  }

  function pressQuestion(questionId: string) {
    if (openId == questionId) {
      setOpenId(null)
      return
    }

    setOpenId(questionId)

    if (isSearching) {
      setUsedSearch(search)
    }

    if (readIds.includes(questionId) == false) {
      setReadIds([...readIds, questionId])
    }
  }

  function rate(questionId: string, didHelp: boolean) {
    if (didHelp) {
      setHelpfulIds([...helpfulIds, questionId])
    } else {
      setUnhelpfulIds([...unhelpfulIds, questionId])
    }

    onRate?.(questionId, didHelp)
  }

  function contact() {
    onContact?.({ search: searchToPassOn, readIds, unhelpfulIds })
  }

  function showQuestion(question: HelpQuestion) {
    return (
      <Question
        isHelpful={helpfulIds.includes(question.id)}
        isOpen={question.id == openId}
        isUnhelpful={unhelpfulIds.includes(question.id)}
        key={question.id}
        question={question}
        search={search}
        words={words}
        onPress={pressQuestion}
        onRate={rate}
      />
    )
  }

  let footer: ReactNode = null

  if (onContact != null) {
    footer = (
      <ContactFooter
        isMain={isNothingFound || unhelpfulIds.length > 0}
        readCount={readIds.length}
        search={searchToPassOn}
        words={words}
        onPress={contact}
      />
    )
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={footer}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <SearchField words={words} typed={typed} onType={setTyped} />

      {isSearching && (
        <View style={isNothingFound && styles.wholeRoom}>
          <View
            accessibilityLiveRegion="polite"
            style={isNothingFound && styles.wholeRoom}
          >
            {isNothingFound == false && (
              <Text style={styles.topic}>
                {words.answers(foundQuestions.length)}
              </Text>
            )}

            {isNothingFound && (
              <ScreenMoment
                line={words.noAnswersLine}
                size="small"
                title={words.noAnswers(search)}
              />
            )}
          </View>

          {foundQuestions.map(showQuestion)}
        </View>
      )}

      {isSearching == false &&
        groupByTopic(questions).map(function showTopic(topic) {
          return (
            <View key={topic.name}>
              {topic.name != null && (
                <Text accessibilityRole="header" style={styles.topic}>
                  {topic.name}
                </Text>
              )}
              {topic.questions.map(showQuestion)}
            </View>
          )
        })}
    </ScreenFrame>
  )
}

interface SearchFieldProps {
  typed: string
  words: HelpWords
  onType: (typed: string) => void
}

// As high as the fields and buttons of the other screens.
function SearchField({ typed, words, onType }: SearchFieldProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const field = useRef<TextInputInstance>(null)
  const [isFocused, setIsFocused] = useState(false)

  return (
    <View style={[styles.search, isFocused && styles.searchFocused]}>
      <TextInput
        accessibilityLabel={words.search}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={words.search}
        placeholderTextColor={design.mutedForeground}
        ref={field}
        returnKeyType="search"
        role="searchbox"
        style={styles.searchInput}
        value={typed}
        onBlur={function leave() {
          setIsFocused(false)
        }}
        onChangeText={onType}
        onFocus={function enter() {
          setIsFocused(true)
        }}
      />

      {/* Lies over the field, so a press on it still opens the keyboard. */}
      <View style={styles.searchSign}>
        <Icon
          color={design.mutedForeground}
          height={20}
          name="search"
          width={20}
        />
      </View>

      {typed != '' && (
        <Pressable
          accessibilityLabel={words.clearSearch}
          accessibilityRole="button"
          style={styles.clear}
          onPress={function clearSearch() {
            onType('')
            field.current?.focus()
          }}
        >
          <Icon
            color={design.mutedForeground}
            height={20}
            name="close"
            width={20}
          />
        </Pressable>
      )}
    </View>
  )
}

interface QuestionProps {
  question: HelpQuestion
  search: string
  isOpen: boolean
  isHelpful: boolean
  isUnhelpful: boolean
  words: HelpWords
  onPress: (questionId: string) => void
  onRate: (questionId: string, didHelp: boolean) => void
}

function Question({
  question,
  search,
  isOpen,
  isHelpful,
  isUnhelpful,
  words,
  onPress,
  onRate,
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
    <View style={styles.question}>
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
}

// The words someone looked for stand out, and the rest steps back.
function FoundText({
  text,
  search,
  isStrong = false,
  isQuiet = false,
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
}

function RateButton({ label, onPress }: RateButtonProps) {
  const styles = useStyles(createStyles)

  function pickRateLook({ pressed }: PressableStateCallbackType) {
    return [styles.rate, pressed && styles.pressed]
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

interface ContactFooterProps {
  search: string
  readCount: number
  isMain: boolean
  words: HelpWords
  onPress: () => void
}

function ContactFooter({
  search,
  readCount,
  isMain,
  words,
  onPress,
}: ContactFooterProps) {
  const styles = useStyles(createStyles)
  let passedOn: string | null = null
  let variant: 'main' | 'outline' = 'outline'

  if (search != '' && readCount > 0) {
    passedOn = words.passOnBoth(search, readCount)
  } else if (search != '') {
    passedOn = words.passOnSearch(search)
  } else if (readCount > 0) {
    passedOn = words.passOnAnswers(readCount)
  }

  if (isMain) {
    variant = 'main'
  }

  return (
    <>
      {passedOn != null && <Text style={styles.passedOn}>{passedOn}</Text>}
      <ScreenButton label={words.contact} variant={variant} onPress={onPress} />
    </>
  )
}

const TOUCH_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    search: {
      height: 52,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    searchInput: {
      height: 50,
      paddingStart: 46,
      paddingEnd: 52,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    searchSign: {
      position: 'absolute',
      top: 15,
      start: 16,
      pointerEvents: 'none',
    },
    clear: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topic: {
      marginBottom: 4,
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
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
    wholeRoom: {
      flexGrow: 1,
    },
    passedOn: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
