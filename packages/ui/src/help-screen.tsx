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
import { Entrance } from './entrance'
import {
  findQuestions,
  findSentence,
  groupByTopic,
  type HelpQuestion,
  markFoundWords,
} from './help-search'
import { Icon } from './icon'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type { HelpQuestion } from './help-search'

export interface HelpWords {
  back: string
  title: string
  search: string
  clearSearch: string
  answers: (count: number) => string
  noAnswers: (search: string) => string
  noAnswersLine: string
  didItHelp: string
  yes: string
  no: string
  helped: string
  // Leads to the button at the bottom of the screen.
  didNotHelp: string
  contact: string
  // What goes along with the message, so nobody starts over.
  passOnSearch: (search: string) => string
  passOnAnswers: (count: number) => string
  passOnBoth: (search: string, count: number) => string
}

const DEFAULT_WORDS: HelpWords = {
  back: 'Back',
  title: 'How can we help?',
  search: 'Search',
  clearSearch: 'Clear search',
  answers: function writeAnswers(count) {
    if (count == 1) {
      return '1 answer'
    }

    return `${count} answers`
  },
  noAnswers: function writeNoAnswers(search) {
    return `Nothing about “${search}” yet`
  },
  noAnswersLine: 'Try another word, or ask us. A person reads every message.',
  didItHelp: 'Did this help?',
  yes: 'Yes',
  no: 'No',
  helped: 'Good to hear',
  didNotHelp: "Then write to us, and we'll look at it together",
  contact: 'Write to us',
  passOnSearch: function writeSearch(search) {
    return `We'll see that you looked for “${search}”`
  },
  passOnAnswers: function writeAnswersRead(count) {
    if (count == 1) {
      return "We'll see which answer you read"
    }

    return `We'll see which ${count} answers you read`
  },
  passOnBoth: function writeBoth(search, count) {
    if (count == 1) {
      return `We'll see “${search}” and the answer you read`
    }

    return `We'll see “${search}” and the ${count} answers you read`
  },
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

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
  words: ownWords,
  picture,
  insets = NO_INSETS,
  style,
  onContact,
  onRate,
  onBack,
}: HelpScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)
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
      backLabel={words.back}
      footer={footer}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <SearchField words={words} typed={typed} onType={setTyped} />

      {isSearching && (
        <View>
          <View accessibilityLiveRegion="polite">
            {isNothingFound == false && (
              <Text style={looks.topic}>
                {words.answers(foundQuestions.length)}
              </Text>
            )}

            {isNothingFound && (
              <View style={looks.nothing}>
                <Text style={looks.nothingTitle}>
                  {words.noAnswers(search)}
                </Text>
                <Text style={looks.nothingLine}>{words.noAnswersLine}</Text>
              </View>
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
                <Text accessibilityRole="header" style={looks.topic}>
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const field = useRef<TextInputInstance>(null)
  const [isFocused, setIsFocused] = useState(false)

  return (
    <View style={[looks.search, isFocused && looks.searchFocused]}>
      <TextInput
        accessibilityLabel={words.search}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={words.search}
        placeholderTextColor={theme.mutedForeground}
        ref={field}
        returnKeyType="search"
        role="searchbox"
        style={looks.searchInput}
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
      <View style={looks.searchSign}>
        <Icon
          color={theme.mutedForeground}
          height={20}
          name="search"
          width={20}
        />
      </View>

      {typed != '' && (
        <Pressable
          accessibilityLabel={words.clearSearch}
          accessibilityRole="button"
          style={looks.clear}
          onPress={function clearSearch() {
            onType('')
            field.current?.focus()
          }}
        >
          <Icon
            color={theme.mutedForeground}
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
    return [looks.row, pressed && looks.pressed]
  }

  return (
    <View style={looks.question}>
      <Pressable
        accessibilityLabel={spokenQuestion}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        style={pickRowLook}
        onPress={function pressRow() {
          onPress(question.id)
        }}
      >
        <View style={looks.rowWords}>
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
          color={theme.mutedForeground}
          height={18}
          name={signName}
          width={18}
        />
      </Pressable>

      {isOpen && (
        <Entrance preset="fade" style={looks.opened}>
          <Text selectable={true} style={looks.answer}>
            {question.answer}
          </Text>

          <View accessibilityLiveRegion="polite" style={looks.rating}>
            {isRated == false && (
              <>
                <Text style={looks.ratingWords}>{words.didItHelp}</Text>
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

            {isHelpful && <Text style={looks.ratingWords}>{words.helped}</Text>}
            {isUnhelpful && (
              <Text style={looks.ratingWords}>{words.didNotHelp}</Text>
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
  const looks = useLooks(describeLooks)
  const parts = markFoundWords(text, search)

  const hasFoundWords = parts.some(function isFound(part) {
    return part.isFound
  })

  return (
    <Text
      style={[
        looks.questionWords,
        isStrong && looks.questionOpen,
        isQuiet && looks.sentence,
        hasFoundWords && looks.stepsBack,
      ]}
    >
      {parts.map(function showPart(part) {
        return (
          <Text key={part.start} style={part.isFound && looks.found}>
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
  const looks = useLooks(describeLooks)

  function pickRateLook({ pressed }: PressableStateCallbackType) {
    return [looks.rate, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickRateLook}
      onPress={onPress}
    >
      <Text style={looks.rateWords}>{label}</Text>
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
  const looks = useLooks(describeLooks)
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
      {passedOn != null && <Text style={looks.passedOn}>{passedOn}</Text>}
      <ScreenButton label={words.contact} variant={variant} onPress={onPress} />
    </>
  )
}

const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    search: {
      height: 52,
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
    },
    searchFocused: {
      borderColor: theme.foreground,
    },
    searchInput: {
      height: 50,
      paddingStart: 46,
      paddingEnd: 52,
      color: theme.foreground,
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
      color: theme.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    question: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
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
      color: theme.foreground,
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
      color: theme.mutedForeground,
    },
    found: {
      color: theme.foreground,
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
      color: theme.foreground,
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
      color: theme.mutedForeground,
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
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    nothing: {
      gap: 8,
      paddingTop: 8,
    },
    nothingTitle: {
      color: theme.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    nothingLine: {
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 24,
    },
    passedOn: {
      color: theme.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
