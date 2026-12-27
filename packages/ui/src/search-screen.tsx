import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { markFoundWords } from './help-search'
import { Icon } from './icon'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-frame'
import { ScreenRow, ScreenRowGroup } from './screen-row'
import {
  SearchScreenField,
  SearchScreenFilters,
  useIsWaitingLong,
} from './search-screen-field'
import { SearchResults } from './search-screen-results'
import {
  type CheckedWay,
  countResults,
  forgetSearch,
  pressFilter,
  rememberSearch,
  type SearchFilter,
} from './search-screen-rules'
import { Skeleton } from './skeleton'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import {
  type SearchCall,
  useSearchAnswers,
  useWaysOn,
} from './use-search-answers'

export type {
  SearchAnswer,
  SearchFilter,
  SearchGroup,
  SearchResult,
} from './search-screen-rules'
export type { SearchRequest } from './use-search-answers'

export interface SearchWords {
  cancel: string
  search: string
  clearSearch: string
  filters: string
  recent: string
  clearRecent: string
  forget: (text: string) => string
  forgotten: string
  undo: string
  ideas: string
  // On an empty start, until there is something recent.
  startTitle: string
  startLine: string
  results: (count: number) => string
  showAll: (count: number) => string
  noResults: (text: string) => string
  // Over the ways that find something.
  waysOn: string
  onlyWords: (text: string) => string
  withoutFilter: (label: string) => string
  withoutFilters: string
  noWays: string
  ask: string
  failed: string
  failedLine: string
  tryAgain: string
  offline: string
  offlineLine: (text: string) => string
}

const DEFAULT_WORDS: SearchWords = {
  cancel: 'Cancel',
  search: 'Search',
  clearSearch: 'Clear search',
  filters: 'Filters',
  recent: 'Recent',
  clearRecent: 'Clear',
  forget: function writeForget(text) {
    return `Forget “${text}”`
  },
  forgotten: 'Removed',
  undo: 'Undo',
  ideas: 'Good to start with',
  startTitle: 'What are you looking for?',
  startLine: 'One word is enough.',
  results: function writeResults(count) {
    if (count == 1) {
      return '1 result'
    }

    return `${count} results`
  },
  showAll: function writeShowAll(count) {
    return `Show all ${count}`
  },
  noResults: function writeNoResults(text) {
    return `Nothing for “${text}”`
  },
  waysOn: 'Closest matches',
  onlyWords: function writeOnlyWords(text) {
    return `Only “${text}”`
  },
  withoutFilter: function writeWithoutFilter(label) {
    return `Without “${label}”`
  },
  withoutFilters: 'Without filters',
  noWays: 'Try another word, or a shorter one.',
  ask: 'Ask us',
  failed: "The search didn't work",
  failedLine: 'What you typed is still here.',
  tryAgain: 'Try again',
  offline: "You're offline",
  offlineLine: function writeOfflineLine(text) {
    return `We'll look for “${text}” as soon as you're back.`
  },
}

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

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }
const MOST_COMPLETIONS = 3

export function SearchScreen({
  onSearch,
  onOpen,
  recent: heldRecent,
  defaultRecent = [],
  onRecentChange,
  ideas = [],
  filters = [],
  defaultFilterIds = [],
  defaultSearch = '',
  offline = false,
  mostExtraSearches = 3,
  autoFocus = false,
  words: ownWords,
  insets = NO_INSETS,
  style,
  onAsk,
  onBack,
}: SearchScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)
  const [typed, setTyped] = useState(defaultSearch)
  const [ownRecent, setOwnRecent] = useState(defaultRecent)
  // Offered until a search is chosen.
  const [showsCompletions, setShowsCompletions] = useState(false)
  const page = useRef<ScrollViewInstance>(null)
  const recent = heldRecent ?? ownRecent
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

  function keepRecent(nextRecent: string[]) {
    setOwnRecent(nextRecent)
    onRecentChange?.(nextRecent)
  }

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

  function showBody() {
    if (isAsking == false) {
      return (
        <StartPage
          ideas={ideas}
          recent={recent}
          words={words}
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

    const resultCount = countResults(answered.answer)

    return (
      <View style={[looks.answer, isWaitingLong && looks.olderAnswer]}>
        {showsCompletions && isAnswered && (
          <Completions
            completions={answered.answer.completions ?? []}
            text={question.text}
            onSearch={searchFor}
          />
        )}

        {resultCount > 0 && (
          <SearchResults
            answer={answered.answer}
            showAllLabel={words.showAll}
            text={answered.question.text}
            onOpen={open}
          />
        )}

        {resultCount == 0 && (
          <NoResults
            answered={answered}
            filters={filters}
            mostExtraSearches={mostExtraSearches}
            words={words}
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

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[looks.screen, { paddingTop: insets.top }, style]}
    >
      <View style={looks.top}>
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
            style={looks.cancel}
            onPress={onBack}
          >
            <Text style={looks.cancelWords}>{words.cancel}</Text>
          </Pressable>
        )}
      </View>

      {isAsking && filters.length > 0 && (
        <View style={looks.filters}>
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

      <Text accessibilityLiveRegion="polite" style={looks.onlySpoken}>
        {spokenCount}
      </Text>

      <ScrollView
        contentContainerStyle={[
          looks.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ref={page}
        style={looks.scroll}
      >
        {showBody()}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

interface StartPageProps {
  recent: readonly string[]
  ideas: readonly string[]
  words: SearchWords
  onSearch: (text: string) => void
  onRecentChange: (recent: string[]) => void
}

function StartPage({
  recent,
  ideas,
  words,
  onSearch,
  onRecentChange,
}: StartPageProps) {
  const looks = useLooks(describeLooks)
  // The list before the last removal, to bring it back.
  const [removedFrom, setRemovedFrom] = useState<readonly string[] | null>(null)

  function changeRecent(nextRecent: string[]) {
    setRemovedFrom(recent)
    onRecentChange(nextRecent)
  }

  function undoRemoval() {
    if (removedFrom != null) {
      onRecentChange([...removedFrom])
      setRemovedFrom(null)
    }
  }

  if (recent.length == 0 && ideas.length == 0 && removedFrom == null) {
    return <Notice line={words.startLine} title={words.startTitle} />
  }

  return (
    <View style={looks.start}>
      {(recent.length > 0 || removedFrom != null) && (
        <View>
          <View style={looks.heading}>
            <Text accessibilityRole="header" style={looks.headingWords}>
              {words.recent}
            </Text>

            {removedFrom == null && (
              <QuietButton
                label={words.clearRecent}
                onPress={function clearRecent() {
                  changeRecent([])
                }}
              />
            )}

            {removedFrom != null && (
              <View accessibilityLiveRegion="polite" style={looks.removed}>
                <Text style={looks.headingWords}>{words.forgotten}</Text>
                <QuietButton label={words.undo} onPress={undoRemoval} />
              </View>
            )}
          </View>

          <View style={looks.rows}>
            {recent.map(function showRecent(text) {
              return (
                <RecentRow
                  forgetLabel={words.forget(text)}
                  key={text}
                  text={text}
                  onForget={function forgetThis() {
                    changeRecent(forgetSearch(recent, text))
                  }}
                  onSearch={onSearch}
                />
              )
            })}
          </View>
        </View>
      )}

      {ideas.length > 0 && (
        <View>
          <Text
            accessibilityRole="header"
            style={[looks.headingWords, looks.ideasHeading]}
          >
            {words.ideas}
          </Text>
          <View style={looks.ideas}>
            {ideas.map(function showIdea(idea) {
              return <Idea key={idea} text={idea} onSearch={onSearch} />
            })}
          </View>
        </View>
      )}
    </View>
  )
}

interface QuietButtonProps {
  label: string
  onPress: () => void
}

function QuietButton({ label, onPress }: QuietButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={looks.quietButton}
      onPress={onPress}
    >
      <Text style={looks.quietWords}>{label}</Text>
    </Pressable>
  )
}

interface RecentRowProps {
  text: string
  forgetLabel: string
  onSearch: (text: string) => void
  onForget: () => void
}

function RecentRow({ text, forgetLabel, onSearch, onForget }: RecentRowProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  function pickSearchLook({ pressed }: PressableStateCallbackType) {
    return [looks.recentSearch, pressed && looks.pressed]
  }

  return (
    <View style={looks.recentRow}>
      <Pressable
        accessibilityLabel={text}
        accessibilityRole="button"
        style={pickSearchLook}
        onPress={function searchAgain() {
          onSearch(text)
        }}
      >
        <Icon
          color={theme.mutedForeground}
          height={20}
          name="clock"
          width={20}
        />
        <Text numberOfLines={1} style={looks.recentWords}>
          {text}
        </Text>
      </Pressable>

      <Pressable
        accessibilityLabel={forgetLabel}
        accessibilityRole="button"
        style={looks.forget}
        onPress={onForget}
      >
        <Icon
          color={theme.mutedForeground}
          height={18}
          name="close"
          width={18}
        />
      </Pressable>
    </View>
  )
}

interface IdeaProps {
  text: string
  onSearch: (text: string) => void
}

function Idea({ text, onSearch }: IdeaProps) {
  const looks = useLooks(describeLooks)

  function pickIdeaLook({ pressed }: PressableStateCallbackType) {
    return [looks.idea, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={text}
      accessibilityRole="button"
      style={pickIdeaLook}
      onPress={function tryIdea() {
        onSearch(text)
      }}
    >
      <Text style={looks.ideaWords}>{text}</Text>
    </Pressable>
  )
}

interface CompletionsProps {
  completions: readonly string[]
  text: string
  onSearch: (text: string) => void
}

// What is typed steps back, and the words that come next stand out.
function Completions({ completions, text, onSearch }: CompletionsProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  if (completions.length == 0) {
    return null
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.completion, pressed && looks.pressed]
  }

  return (
    <View style={looks.completions}>
      {completions
        .slice(0, MOST_COMPLETIONS)
        .map(function showCompletion(completion) {
          return (
            <Pressable
              accessibilityLabel={completion}
              accessibilityRole="button"
              key={completion}
              style={pickRowLook}
              onPress={function chooseCompletion() {
                onSearch(completion)
              }}
            >
              <Icon
                color={theme.mutedForeground}
                height={20}
                name="search"
                width={20}
              />
              <Text numberOfLines={1} style={looks.completionWords}>
                {markFoundWords(completion, text).map(function showPart(part) {
                  return (
                    <Text
                      key={part.start}
                      style={part.isFound && looks.typedPart}
                    >
                      {part.text}
                    </Text>
                  )
                })}
              </Text>
            </Pressable>
          )
        })}
    </View>
  )
}

interface NoResultsProps {
  answered: NonNullable<ReturnType<typeof useSearchAnswers>['answered']>
  filters: readonly SearchFilter[]
  words: SearchWords
  mostExtraSearches: number
  onSearch: SearchCall
  onTakeWay: (way: CheckedWay) => void
  onAsk: ((text: string) => void) | undefined
}

// Every way on was tried before it is offered, so none leads to nothing again.
function NoResults({
  answered,
  filters,
  words,
  mostExtraSearches,
  onSearch,
  onTakeWay,
  onAsk,
}: NoResultsProps) {
  const looks = useLooks(describeLooks)
  const { question, answer } = answered
  const ways = useWaysOn({ question, answer, mostExtraSearches, onSearch })

  function writeWay(way: CheckedWay) {
    if (way.change == 'all-filters') {
      return words.withoutFilters
    }

    const filter = filters.find(function isLeftOut({ id }) {
      return id == way.filterId
    })

    if (filter != null) {
      return words.withoutFilter(filter.label)
    }

    if (way.change == 'word') {
      return words.onlyWords(way.question.text)
    }

    return `“${way.question.text}”`
  }

  return (
    <View style={looks.noResults}>
      <Text accessibilityRole="header" style={looks.noticeTitle}>
        {words.noResults(question.text)}
      </Text>

      {ways == null && <WaitingWays />}

      {ways != null && ways.length > 0 && (
        <ScreenRowGroup style={looks.ways} title={words.waysOn}>
          {ways.map(function showWay(way) {
            return (
              <ScreenRow
                key={`${way.question.text} ${way.question.filterIds.join(' ')}`}
                title={writeWay(way)}
                value={words.results(way.resultCount)}
                onPress={function takeThisWay() {
                  onTakeWay(way)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      )}

      {ways != null && ways.length == 0 && (
        <Text style={looks.noticeLine}>{words.noWays}</Text>
      )}

      {ways != null && onAsk != null && (
        <View style={looks.ask}>
          <ScreenButton
            label={words.ask}
            variant="outline"
            onPress={function askTheApp() {
              onAsk(question.text)
            }}
          />
        </View>
      )}
    </View>
  )
}

interface NoticeProps {
  title: string
  line: string
  children?: ReactNode
}

function Notice({ title, line, children }: NoticeProps) {
  const looks = useLooks(describeLooks)

  return (
    <View accessibilityLiveRegion="polite" style={looks.notice}>
      <Text style={looks.noticeTitle}>{title}</Text>
      <Text style={looks.noticeLine}>{line}</Text>
      {children != null && <View style={looks.ask}>{children}</View>}
    </View>
  )
}

interface WaitingRowsProps {
  isShown: boolean
}

// As high as real rows, so nothing jumps when they come.
function WaitingRows({ isShown }: WaitingRowsProps) {
  const looks = useLooks(describeLooks)

  if (isShown == false) {
    return null
  }

  return (
    <View aria-hidden={true} style={looks.waitingRows}>
      {WAITING_WIDTHS.map(function showWaitingRow(width) {
        return (
          <View key={width} style={looks.waitingRow}>
            <Skeleton entrance="fade" style={looks.waitingPicture} />
            <View style={looks.waitingWords}>
              <Skeleton
                entrance="fade"
                style={[looks.waitingTitle, { width }]}
              />
              <Skeleton entrance="fade" style={looks.waitingLine} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function WaitingWays() {
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden={true} style={looks.waitingWays}>
      <Skeleton entrance="fade" style={looks.waitingLine} />
      <Skeleton entrance="fade" style={looks.waitingWay} />
    </View>
  )
}

const TOUCH_SIDE = 44
const SIDE_GAP = 24
const WIDEST_CONTENT = 440
const WAITING_WIDTHS = [168, 132, 190, 120]

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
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
      color: theme.foreground,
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
      gap: 24,
    },
    olderAnswer: {
      opacity: 0.45,
    },
    start: {
      gap: 32,
    },
    heading: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginTop: -12,
    },
    headingWords: {
      color: theme.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    removed: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    quietButton: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    quietWords: {
      color: theme.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
    rows: {
      overflow: 'hidden',
    },
    recentRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    recentSearch: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    recentWords: {
      flex: 1,
      color: theme.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    forget: {
      width: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.55,
    },
    ideasHeading: {
      marginBottom: 12,
    },
    ideas: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    idea: {
      minHeight: TOUCH_SIDE,
      maxWidth: '100%',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: TOUCH_SIDE / 2,
      backgroundColor: theme.secondary,
    },
    ideaWords: {
      color: theme.secondaryForeground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
    completions: {
      marginTop: -8,
    },
    completion: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    completionWords: {
      flex: 1,
      color: theme.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    typedPart: {
      color: theme.mutedForeground,
      fontWeight: '400',
    },
    noResults: {
      paddingTop: 12,
    },
    noticeTitle: {
      color: theme.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    noticeLine: {
      marginTop: 8,
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    ways: {
      marginTop: 20,
    },
    ask: {
      marginTop: 24,
    },
    notice: {
      paddingTop: 12,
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
      borderRadius: theme.radiusLarge,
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
    waitingWays: {
      gap: 14,
      paddingTop: 22,
    },
    waitingWay: {
      height: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
