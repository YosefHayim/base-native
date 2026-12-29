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
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Skeleton } from '../feedback/skeleton'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { markFoundWords } from './help-search'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-frame'
import { ScreenMoment } from './screen-moment'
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
import {
  englishSearchScreenWords,
  type SearchWords,
} from './search-screen-words'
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
export type { SearchWords } from './search-screen-words'
export type { SearchRequest } from './use-search-answers'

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
  const words = useWords('searchScreen', englishSearchScreenWords, ownWords)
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

  const hasNoResults = answered != null && countResults(answered.answer) == 0
  let roomAtTheEnd = 32

  // The button of a moment stands as low as on every other screen.
  if (hasFailed || hasNoResults) {
    roomAtTheEnd = 16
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
          { paddingBottom: insets.bottom + roomAtTheEnd },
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
  const design = useDesign()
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
          color={design.mutedForeground}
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
          color={design.mutedForeground}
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
  const design = useDesign()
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
                color={design.mutedForeground}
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

  // The ways are a list from the top, no ways is a moment in the middle. The
  // title waits until it knows its place, so it never jumps. A screen reader says
  // it at once.
  if (ways == null) {
    return <WaitingWays label={words.noResults(question.text)} />
  }

  let askButton: ReactNode = null

  if (onAsk != null) {
    askButton = (
      <ScreenButton
        label={words.ask}
        variant="outline"
        onPress={function askTheApp() {
          onAsk(question.text)
        }}
      />
    )
  }

  if (ways.length == 0) {
    return (
      <ScreenMoment
        footer={askButton}
        line={words.noWays}
        size="small"
        title={words.noResults(question.text)}
      />
    )
  }

  return (
    <View style={looks.noResults}>
      <Text accessibilityRole="header" style={looks.noResultsTitle}>
        {words.noResults(question.text)}
      </Text>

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

      {askButton != null && <View style={looks.ask}>{askButton}</View>}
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
      <ScreenMoment footer={children} line={line} size="small" title={title} />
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

interface WaitingWaysProps {
  label: string
}

function WaitingWays({ label }: WaitingWaysProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessible={true}
      aria-busy={true}
      aria-label={label}
      role="status"
      style={looks.waitingWays}
    >
      <Skeleton entrance="fade" style={looks.waitingLine} />
      <Skeleton entrance="fade" style={looks.waitingWay} />
    </View>
  )
}

const TOUCH_SIDE = 44
const SIDE_GAP = 24
const WIDEST_CONTENT = 440
const WAITING_WIDTHS = [168, 132, 190, 120]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      color: design.mutedForeground,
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
      color: design.foreground,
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
      color: design.foreground,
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
      backgroundColor: design.secondary,
    },
    ideaWords: {
      color: design.secondaryForeground,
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
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    typedPart: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    noResults: {
      paddingTop: 12,
    },
    noResultsTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    ways: {
      marginTop: 20,
    },
    ask: {
      marginTop: 24,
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
