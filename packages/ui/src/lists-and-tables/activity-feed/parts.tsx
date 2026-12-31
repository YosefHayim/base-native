import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../../design/touchmade'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRowHeight } from '../../hooks/use-row-height'
import { useWords } from '../../hooks/use-words'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { pickAvatarSize } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import {
  ActivityPile,
  PILE_MILLISECONDS,
  readHeadHeight,
  readLineHeight,
} from './pile'
import { type ActivityChange, type ActivityItem, listNewChanges } from './rules'
import { type ActivityFeedWords, englishActivityFeedWords } from './words'

export interface ActivityFeedProps {
  // One entry for each thing that changed, however many people changed it.
  items: readonly ActivityItem[]
  // Goes to the thing. Without it the whole entry opens its history.
  onItemPress?: (itemId: string) => void
  // The place to keep its changes as read.
  onItemOpen?: (itemId: string) => void
  defaultOpenItemIds?: readonly string[]
  words?: Partial<ActivityFeedWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ActivityFeedListProps extends ActivityFeedProps {
  entryStyle: StyleProp<ViewStyle>
  renderEntry: (item: ActivityItem, newestChange: ActivityChange) => ReactNode
}

interface ActivityEntryProps {
  item: ActivityItem
  startsOpen: boolean
  words: ActivityFeedWords
  onItemPress: ((itemId: string) => void) | undefined
  onItemOpen: ((itemId: string) => void) | undefined
  style: StyleProp<ViewStyle>
  renderEntry: (item: ActivityItem, newestChange: ActivityChange) => ReactNode
}

export function ActivityFeedList({
  items,
  onItemPress,
  onItemOpen,
  defaultOpenItemIds = [],
  words: passedWords,
  style,
  entrance,
  entryStyle,
  renderEntry,
}: ActivityFeedListProps) {
  const words = useWords('activityFeed', englishActivityFeedWords, passedWords)

  return (
    <Entrance preset={entrance} style={style}>
      {items.map(function showEntry(item) {
        return (
          <ActivityEntry
            item={item}
            key={item.id}
            onItemOpen={onItemOpen}
            onItemPress={onItemPress}
            renderEntry={renderEntry}
            startsOpen={defaultOpenItemIds.includes(item.id)}
            style={entryStyle}
            words={words}
          />
        )
      })}
    </Entrance>
  )
}

function ActivityEntry({
  item,
  startsOpen,
  words,
  onItemPress,
  onItemOpen,
  style,
  renderEntry,
}: ActivityEntryProps) {
  const design = useDesign()
  const [isOpen, setIsOpen] = useState(startsOpen)
  const [seenChangeIds, setSeenChangeIds] = useState<readonly string[]>([])
  const [headHeight, setHeadHeight] = useState(readHeadHeight(design))
  const [lineTops, setLineTops] = useState<Readonly<Record<string, number>>>({})
  const [historyHeight, setHistoryHeight] = useState<number | null>(null)
  const { openness, isMoving } = useOpenness(isOpen, historyHeight != null)

  const [newestChange, ...earlierChanges] = item.changes

  if (newestChange == null) {
    return null
  }

  const newChanges = listNewChanges(item.changes, seenChangeIds)
  const hasEarlierChanges = earlierChanges.length > 0
  const hasHistory = hasEarlierChanges && (isOpen || isMoving)
  const faceTop = (readHeadHeight(design) - pickAvatarSize('md', design)) / 2

  const topsInEntry: Record<string, number> = { [newestChange.id]: faceTop }

  for (const [changeId, lineTop] of Object.entries(lineTops)) {
    topsInEntry[changeId] = headHeight + lineTop
  }

  function rememberAsSeen() {
    const changeIds = item.changes.map(function readId({ id }) {
      return id
    })

    setSeenChangeIds(changeIds)
  }

  function toggleHistory() {
    if (isOpen) {
      rememberAsSeen()
      setIsOpen(false)
      return
    }

    setIsOpen(true)
    onItemOpen?.(item.id)
  }

  function pressItem() {
    rememberAsSeen()
    onItemPress?.(item.id)
  }

  function pickHeadPress() {
    if (onItemPress != null) {
      return pressItem
    }

    if (hasEarlierChanges) {
      return toggleHistory
    }

    return undefined
  }

  function pickHeadState() {
    if (onItemPress == null && hasEarlierChanges) {
      return isOpen
    }

    return undefined
  }

  function rememberLineTop(changeId: string, lineTop: number) {
    setLineTops(function addLine(tops) {
      return { ...tops, [changeId]: lineTop }
    })
  }

  const entry: OpenEntry = {
    changes: item.changes,
    earlierChanges,
    newChanges,
    words,
    isOpen,
    isMoving,
    hasHistory,
    hasEarlierChanges,
    openness,
    historyHeight,
    lineTops: topsInEntry,
    headPress: pickHeadPress(),
    headState: pickHeadState(),
    toggleHistory,
    rememberHeadHeight: setHeadHeight,
    rememberHistoryHeight: setHistoryHeight,
    rememberLineTop,
  }

  return (
    <OpenEntryContext value={entry}>
      <View style={style}>{renderEntry(item, newestChange)}</View>
    </OpenEntryContext>
  )
}

interface OpenEntry {
  changes: readonly ActivityChange[]
  earlierChanges: readonly ActivityChange[]
  newChanges: readonly ActivityChange[]
  words: ActivityFeedWords
  isOpen: boolean
  isMoving: boolean
  hasHistory: boolean
  hasEarlierChanges: boolean
  openness: Animated.Value
  historyHeight: number | null
  lineTops: Readonly<Record<string, number>>
  headPress: (() => void) | undefined
  headState: boolean | undefined
  toggleHistory: () => void
  rememberHeadHeight: (height: number) => void
  rememberHistoryHeight: (height: number) => void
  rememberLineTop: (changeId: string, lineTop: number) => void
}

const OpenEntryContext = createContext<OpenEntry | null>(null)

function useOpenEntry(): OpenEntry {
  const entry = useContext(OpenEntryContext)

  if (entry == null) {
    throw new Error('A piece of an activity entry stands inside ActivityFeed')
  }

  return entry
}

export function ActivityEntryPile() {
  const { changes, hasHistory, isOpen, lineTops } = useOpenEntry()

  return (
    <ActivityPile
      changes={changes}
      hasHistory={hasHistory}
      isOpen={isOpen}
      lineTops={lineTops}
    />
  )
}

// Everything above the history. The history starts below it.
export function ActivityEntryTop({ children }: { children: ReactNode }) {
  const { rememberHeadHeight } = useOpenEntry()

  function measure(event: LayoutChangeEvent) {
    rememberHeadHeight(event.nativeEvent.layout.height)
  }

  return <View onLayout={measure}>{children}</View>
}

interface ActivityEntryHeadProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

export function ActivityEntryHead({
  children,
  style,
  pressedStyle,
}: ActivityEntryHeadProps) {
  const { headPress, headState } = useOpenEntry()

  function pickHeadLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  if (headPress == null) {
    return <View style={style}>{children}</View>
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={headState}
      onPress={headPress}
      style={pickHeadLook}
    >
      {children}
    </Pressable>
  )
}

interface ActivityNewestChangeProps {
  change: ActivityChange
  children: ReactNode
}

// Fades to the next one when somebody else changes the thing.
export function ActivityNewestChange({
  change,
  children,
}: ActivityNewestChangeProps) {
  return <CrossFade name={change.id}>{children}</CrossFade>
}

interface ActivityChangeTimeProps {
  change: ActivityChange
  style: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}

// The dot stands before the time of a change that nobody has looked at.
export function ActivityChangeTime({
  change,
  style,
  dotStyle,
  labelStyle,
}: ActivityChangeTimeProps) {
  const { newChanges, words } = useOpenEntry()

  return (
    <View style={style}>
      {newChanges.includes(change) && (
        <View aria-label={words.unread} role="img" style={dotStyle} />
      )}
      <Text style={labelStyle}>{change.timeLabel}</Text>
    </View>
  )
}

interface ActivityHistoryProps {
  style: StyleProp<ViewStyle>
  // While it opens or closes, the lines lie over the window that grows.
  movingStyle: StyleProp<ViewStyle>
  changeStyle: StyleProp<ViewStyle>
  renderChange: (change: ActivityChange) => ReactNode
}

export function ActivityHistory({
  style,
  movingStyle,
  changeStyle,
  renderChange,
}: ActivityHistoryProps) {
  const entry = useOpenEntry()
  const design = useDesign()

  if (entry.hasHistory == false) {
    return null
  }

  const windowHeight = entry.openness.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: [0, entry.historyHeight ?? 0],
  })

  function measure(event: LayoutChangeEvent) {
    entry.rememberHistoryHeight(event.nativeEvent.layout.height)
  }

  return (
    <Animated.View
      aria-hidden={entry.isOpen == false}
      style={[
        style,
        entry.isMoving && { height: windowHeight, opacity: entry.openness },
      ]}
    >
      <View onLayout={measure} style={entry.isMoving && movingStyle}>
        {entry.earlierChanges.map(function showEarlierChange(change) {
          function rememberLineTop(event: LayoutChangeEvent) {
            const { y } = event.nativeEvent.layout

            entry.rememberLineTop(change.id, y + design.dialogGap / 2)
          }

          return (
            <View
              key={change.id}
              onLayout={rememberLineTop}
              style={changeStyle}
            >
              {renderChange(change)}
            </View>
          )
        })}
      </View>
    </Animated.View>
  )
}

interface ActivityMoreButtonProps {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  newLabelStyle: StyleProp<TextStyle>
  chevronColor: string
  chevronSize: number
}

export function ActivityMoreButton({
  style,
  pressedStyle,
  labelStyle,
  newLabelStyle,
  chevronColor,
  chevronSize,
}: ActivityMoreButtonProps) {
  const entry = useOpenEntry()
  const design = useDesign()
  const rowHeight = useRowHeight()

  if (entry.hasEarlierChanges == false) {
    return null
  }

  const { words, isOpen, newChanges, earlierChanges } = entry
  const lineHeight = readLineHeight(design)

  // A finger needs more room than the words. The room goes over the lines
  // around it, so the entry doesn't grow.
  const roomForFinger = {
    height: rowHeight,
    marginBottom: (lineHeight - rowHeight) / 2,
    marginTop: (lineHeight - rowHeight) / 2 + design.captionGap,
  }

  const chevronTurn = entry.openness.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: ['0deg', '180deg'],
  })

  let earlierLabel = words.earlier(earlierChanges.length)

  if (isOpen) {
    earlierLabel = words.showLess
  }

  const hasUnseenHistory = isOpen == false && newChanges.length > 0

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [style, roomForFinger, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={entry.toggleHistory}
      style={pickButtonLook}
    >
      <Text style={labelStyle}>{earlierLabel}</Text>
      {hasUnseenHistory && (
        <Text style={newLabelStyle}>{words.newChanges(newChanges.length)}</Text>
      )}

      <Animated.View style={{ transform: [{ rotate: chevronTurn }] }}>
        <ChevronDownIcon color={chevronColor} width={chevronSize} />
      </Animated.View>
    </Pressable>
  )
}

// Opens when the lines are measured, and lets go of the height at the end.
function useOpenness(isOpen: boolean, isMeasured: boolean) {
  const timeScale = useTimeScale()
  const [followedOpen, setFollowedOpen] = useState(isOpen)
  const [isMoving, setIsMoving] = useState(false)
  const openness = useAnimatedValue(Number(isOpen))

  if (followedOpen != isOpen) {
    setFollowedOpen(isOpen)
    setIsMoving(true)
  }

  useEffect(
    function openOrClose() {
      if (isMoving == false || isMeasured == false) {
        return
      }

      const moving = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: PILE_MILLISECONDS * timeScale,
        easing: glideEase,
        // A height cannot move on the native driver.
        useNativeDriver: false,
      })

      moving.start(function rest({ finished }) {
        if (finished) {
          setIsMoving(false)
        }
      })

      return function stopMoving() {
        moving.stop()
      }
    },
    [isMeasured, isMoving, isOpen, openness, timeScale],
  )

  return { openness, isMoving }
}

const CLOSED = 0
const OPENED = 1
