import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { useOwnValue } from '../../hooks/use-own-value'
import { Text } from '../../words-and-labels/text/text'
import { NoResults } from '../no-results/no-results'
import { RecentSearches } from '../recent-searches/recent-searches'
import { ScreenButton } from '../screen-button'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { ScreenMoment } from '../screen-moment'
import { SearchResults } from '../search-results'
import { type SearchCall, useSearchAnswers } from '../use-search-answers'
import {
  SearchScreenField,
  SearchScreenFilters,
  useIsWaitingLong,
} from './field'
import {
  type CheckedWay,
  countResults,
  pressFilter,
  rememberSearch,
  type SearchFilter,
} from './rules'
import { type SearchWords, useSearchWords } from './words'

export type { SearchRequest } from '../use-search-answers'
export type {
  SearchAnswer,
  SearchFilter,
  SearchGroup,
  SearchResult,
} from './rules'
export type { SearchWords } from './words'

interface SearchScreenProps {
  // Every search, also while someone still types. Pass signal to fetch.
  onSearch: SearchCall
  onOpen: (resultId: string, groupId: string) => void
  // The last searches, when the app keeps them.
  recent?: readonly string[] | undefined
  defaultRecent?: readonly string[]
  onRecentChange?: ((recent: string[]) => void) | undefined
  // Searches worth a try, before anything is typed.
  ideas?: readonly string[]
  filters?: readonly SearchFilter[]
  defaultFilterIds?: readonly string[]
  defaultSearch?: string
  offline?: boolean
  // When nothing is found, the screen searches again with small changes, to
  // offer only what finds something. At most this often, and never with 0.
  mostExtraSearches?: number
  // Opens the keyboard with the screen.
  autoFocus?: boolean
  words?: Partial<SearchWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
  // When nothing is found: write to you, or make it.
  onAsk?: ((text: string) => void) | undefined
  onBack?: (() => void) | undefined
}

export function SearchScreen({
  onSearch,
  onOpen,
  recent: passedRecent,
  defaultRecent = [],
  onRecentChange,
  ideas = [],
  filters = [],
  defaultFilterIds = [],
  defaultSearch = '',
  offline = false,
  mostExtraSearches = 3,
  autoFocus = false,
  words: passedWords,
  insets = NO_INSETS,
  style,
  onAsk,
  onBack,
}: SearchScreenProps) {
  const words = useSearchWords(passedWords)
  const styles = useStyles(createStyles)
  const [typed, setTyped] = useState(defaultSearch)
  const [recent, keepRecent] = useOwnValue(
    passedRecent,
    defaultRecent,
    onRecentChange,
  )
  // Offered until a search is chosen.
  const [showsCompletions, setShowsCompletions] = useState(false)
  const page = useRef<ScrollViewInstance>(null)
  const { question, answered, isAnswered, hasFailed, askWhileTyping, askNow } =
    useSearchAnswers({ defaultSearch, defaultFilterIds, offline, onSearch })

  const isAsking = question.text != ''
  const isWaiting =
    isAsking && isAnswered == false && hasFailed == false && offline == false
  const isWaitingLong = useIsWaitingLong(isWaiting)

  useEffect(
    function startNewAnswerAtTheTop() {
      if (answered != null) {
        page.current?.scrollTo({ y: 0, animated: false })
      }
    },
    [answered],
  )

  function type(nextTyped: string) {
    setTyped(nextTyped)
    setShowsCompletions(true)
    askWhileTyping(nextTyped)
  }

  function searchFor(text: string) {
    Keyboard.dismiss()
    setShowsCompletions(false)
    setTyped(text)
    askNow({ text, filterIds: question.filterIds })
    keepRecent(rememberSearch(recent, text))
  }

  function submit() {
    if (isAsking == false) {
      return
    }

    setShowsCompletions(false)
    keepRecent(rememberSearch(recent, question.text))

    // The return key is no reason to load the same answer twice.
    if (isAnswered == false) {
      askNow(question)
    }
  }

  function open(resultId: string, groupId: string) {
    keepRecent(rememberSearch(recent, question.text))
    onOpen(resultId, groupId)
  }

  function takeWay(way: CheckedWay) {
    setTyped(way.question.text)
    setShowsCompletions(false)
    askNow(way.question)
  }

  // Each area below shows at its own moment. To take one out, delete it.
  function showBody() {
    if (isAsking == false) {
      return (
        <RecentSearches
          ideas={ideas}
          recent={recent}
          words={passedWords}
          onRecentChange={keepRecent}
          onSearch={searchFor}
        />
      )
    }

    if (offline && isAnswered == false) {
      return (
        <Notice line={words.offlineLine(question.text)} title={words.offline} />
      )
    }

    if (hasFailed) {
      return (
        <Notice line={words.failedLine} title={words.failed}>
          <ScreenButton
            label={words.tryAgain}
            variant="outline"
            onPress={function tryAgain() {
              askNow(question)
            }}
          />
        </Notice>
      )
    }

    if (answered == null) {
      return <WaitingRows isShown={isWaitingLong} />
    }

    return (
      <View style={[styles.answer, isWaitingLong && styles.olderAnswer]}>
        <SearchResults
          answer={answered.answer}
          withCompletions={showsCompletions && isAnswered}
          text={answered.question.text}
          typed={question.text}
          words={passedWords}
          onOpen={open}
          onSearch={searchFor}
        />

        {countResults(answered.answer) == 0 && (
          <NoResults
            answered={answered}
            filters={filters}
            mostExtraSearches={mostExtraSearches}
            words={passedWords}
            onAsk={onAsk}
            onSearch={onSearch}
            onTakeWay={takeWay}
          />
        )}
      </View>
    )
  }

  let spokenCount = ''

  if (isAnswered && answered != null) {
    spokenCount = words.results(countResults(answered.answer))
  }

  const hasNoResults = answered != null && countResults(answered.answer) == 0
  let roomAtTheEnd = 32

  // The button of a moment stands as low as on every other screen.
  if (hasFailed || hasNoResults) {
    roomAtTheEnd = 16
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop: insets.top }, style]}
    >
      <View style={styles.top}>
        <SearchScreenField
          autoFocus={autoFocus}
          clearLabel={words.clearSearch}
          isWaiting={isWaiting}
          label={words.search}
          typed={typed}
          onSubmit={submit}
          onType={type}
        />
        {onBack != null && (
          <Pressable
            accessibilityLabel={words.cancel}
            accessibilityRole="button"
            style={styles.cancel}
            onPress={onBack}
          >
            <Text style={styles.cancelWords}>{words.cancel}</Text>
          </Pressable>
        )}
      </View>

      {isAsking && filters.length > 0 && (
        <View style={styles.filters}>
          <SearchScreenFilters
            filterIds={question.filterIds}
            filters={filters}
            label={words.filters}
            onPress={function changeFilter(filterId) {
              askNow({
                text: question.text,
                filterIds: pressFilter(filters, question.filterIds, filterId),
              })
            }}
          />
        </View>
      )}

      <Text accessibilityLiveRegion="polite" style={styles.onlySpoken}>
        {spokenCount}
      </Text>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + roomAtTheEnd },
        ]}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ref={page}
        style={styles.scroll}
      >
        {showBody()}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

interface NoticeProps {
  title: string
  line: string
  children?: ReactNode
}

function Notice({ title, line, children }: NoticeProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLiveRegion="polite" style={styles.notice}>
      <ScreenMoment footer={children} line={line} size="small" title={title} />
    </View>
  )
}

// As high as real rows, so nothing jumps when they come.
function WaitingRows({ isShown }: { isShown: boolean }) {
  const styles = useStyles(createStyles)

  if (isShown == false) {
    return null
  }

  return (
    <View aria-hidden={true} style={styles.waitingRows}>
      {WAITING_WIDTHS.map(function showWaitingRow(width) {
        return (
          <View key={width} style={styles.waitingRow}>
            <Skeleton entrance="fade" style={styles.waitingPicture} />
            <View style={styles.waitingWords}>
              <Skeleton
                entrance="fade"
                style={[styles.waitingTitle, { width }]}
              />
              <Skeleton entrance="fade" style={styles.waitingLine} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const SIDE_GAP = 24
const WIDEST_CONTENT = 440
const WAITING_WIDTHS = [168, 132, 190, 120]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    top: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 12,
      paddingHorizontal: SIDE_GAP,
    },
    cancel: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      marginEnd: -SIDE_GAP,
      paddingStart: 16,
      paddingEnd: SIDE_GAP,
    },
    cancelWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 22,
    },
    filters: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      paddingTop: 8,
    },
    onlySpoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      opacity: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      paddingTop: 20,
      paddingHorizontal: SIDE_GAP,
    },
    answer: {
      flexGrow: 1,
      gap: 24,
    },
    olderAnswer: {
      opacity: 0.45,
    },
    notice: {
      flexGrow: 1,
    },
    waitingRows: {
      gap: 20,
      paddingTop: 36,
    },
    waitingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    waitingPicture: {
      width: 48,
      height: 48,
      borderRadius: design.radiusLarge,
    },
    waitingWords: {
      flex: 1,
      gap: 8,
    },
    waitingTitle: {
      height: 14,
    },
    waitingLine: {
      width: 92,
      height: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
