import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRowHeight } from '../hooks/use-row-height'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { pickAvatarSize } from '../people/avatar'
import { Text } from '../words-and-labels/text'
import {
  ActivityPile,
  PILE_MILLISECONDS,
  readHeadHeight,
  readLineHeight,
  readTitleHeight,
} from './activity-feed-pile'
import {
  type ActivityChange,
  type ActivityItem,
  listNewChanges,
} from './activity-feed-rules'

export type { ActivityChange, ActivityItem } from './activity-feed-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    activityFeed: ActivityFeedWords
  }
}

export interface ActivityFeedWords {
  earlier: (count: number) => string
  newChanges: (count: number) => string
  showLess: string
  unread: string
}

const englishWords = {
  earlier(count: number) {
    return `${count} earlier`
  },
  newChanges(count: number) {
    return `${count} new`
  },
  showLess: 'Show less',
  // Only heard, with a screen reader.
  unread: 'New',
}

interface ActivityFeedProps {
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

interface ActivityEntryProps {
  item: ActivityItem
  startsOpen: boolean
  words: ActivityFeedWords
  onItemPress: ((itemId: string) => void) | undefined
  onItemOpen: ((itemId: string) => void) | undefined
}

interface EntryHeadProps {
  children: ReactNode
  isOpen: boolean | undefined
  onPress: (() => void) | undefined
}

interface ChangeLineProps {
  change: ActivityChange
}

interface ChangeTimeProps {
  timeLabel: string
  isNew: boolean
  unreadLabel: string
}

interface MoreButtonProps {
  earlierLabel: string
  newLabel: string | null
  openness: Animated.Value
  isOpen: boolean
  onPress: () => void
}

export function ActivityFeed({
  items,
  onItemPress,
  onItemOpen,
  defaultOpenItemIds = [],
  words: passedWords,
  style,
  entrance,
}: ActivityFeedProps) {
  const styles = useStyles(createStyles)
  const words = useWords('activityFeed', englishWords, passedWords)

  return (
    <Entrance preset={entrance} style={[styles.feed, style]}>
      {items.map(function showEntry(item) {
        return (
          <ActivityEntry
            item={item}
            key={item.id}
            onItemOpen={onItemOpen}
            onItemPress={onItemPress}
            startsOpen={defaultOpenItemIds.includes(item.id)}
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
}: ActivityEntryProps) {
  const styles = useStyles(createStyles)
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

  function pickEarlierLabel() {
    if (isOpen) {
      return words.showLess
    }

    return words.earlier(earlierChanges.length)
  }

  function pickNewLabel() {
    if (isOpen || newChanges.length == 0) {
      return null
    }

    return words.newChanges(newChanges.length)
  }

  function rememberHeadHeight(event: LayoutChangeEvent) {
    setHeadHeight(event.nativeEvent.layout.height)
  }

  function rememberHistoryHeight(event: LayoutChangeEvent) {
    setHistoryHeight(event.nativeEvent.layout.height)
  }

  function isNew(change: ActivityChange) {
    return newChanges.includes(change)
  }

  const windowHeight = openness.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: [0, historyHeight ?? 0],
  })

  return (
    <View style={styles.entry}>
      <ActivityPile
        changes={item.changes}
        hasHistory={hasHistory}
        isOpen={isOpen}
        lineTops={topsInEntry}
      />

      <View style={styles.body}>
        <View onLayout={rememberHeadHeight}>
          <EntryHead isOpen={pickHeadState()} onPress={pickHeadPress()}>
            <View style={styles.titleLine}>
              <Text style={styles.title}>{item.title}</Text>
              <ChangeTime
                isNew={isNew(newestChange)}
                timeLabel={newestChange.timeLabel}
                unreadLabel={words.unread}
              />
            </View>

            <CrossFade name={newestChange.id}>
              <ChangeLine change={newestChange} />
            </CrossFade>
          </EntryHead>

          {item.content != null && (
            <View style={styles.content}>{item.content}</View>
          )}
        </View>

        {hasHistory && (
          <Animated.View
            aria-hidden={isOpen == false}
            style={[
              styles.window,
              isMoving && { height: windowHeight, opacity: openness },
            ]}
          >
            <View
              onLayout={rememberHistoryHeight}
              style={isMoving && styles.movingHistory}
            >
              {earlierChanges.map(function showEarlierChange(change) {
                function rememberLineTop(event: LayoutChangeEvent) {
                  const { y } = event.nativeEvent.layout

                  setLineTops(function addLine(tops) {
                    return { ...tops, [change.id]: y + design.dialogGap / 2 }
                  })
                }

                return (
                  <View
                    key={change.id}
                    onLayout={rememberLineTop}
                    style={styles.earlierChange}
                  >
                    <View style={styles.earlierLine}>
                      <ChangeLine change={change} />
                    </View>
                    <ChangeTime
                      isNew={isNew(change)}
                      timeLabel={change.timeLabel}
                      unreadLabel={words.unread}
                    />
                  </View>
                )
              })}
            </View>
          </Animated.View>
        )}

        {hasEarlierChanges && (
          <MoreButton
            earlierLabel={pickEarlierLabel()}
            isOpen={isOpen}
            newLabel={pickNewLabel()}
            onPress={toggleHistory}
            openness={openness}
          />
        )}
      </View>
    </View>
  )
}

function EntryHead({ children, isOpen, onPress }: EntryHeadProps) {
  const styles = useStyles(createStyles)

  function pickHeadLook({ pressed }: PressableStateCallbackType) {
    return [styles.head, pressed && styles.pressed]
  }

  if (onPress == null) {
    return <View style={styles.head}>{children}</View>
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={onPress}
      style={pickHeadLook}
    >
      {children}
    </Pressable>
  )
}

function ChangeLine({ change }: ChangeLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.change}>
      <Text style={styles.sentence}>
        <Text style={styles.personName}>{change.personName}</Text>
        {` ${change.action}`}
      </Text>

      {change.note != null && <Text style={styles.note}>{change.note}</Text>}
    </View>
  )
}

function ChangeTime({ timeLabel, isNew, unreadLabel }: ChangeTimeProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.time}>
      {isNew && (
        <View aria-label={unreadLabel} role="img" style={styles.newDot} />
      )}
      <Text style={styles.timeLabel}>{timeLabel}</Text>
    </View>
  )
}

function MoreButton({
  earlierLabel,
  newLabel,
  openness,
  isOpen,
  onPress,
}: MoreButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const rowHeight = useRowHeight()

  // A finger needs more room than the words. The room goes over the lines
  // around it, so the entry doesn't grow.
  const roomForFinger = {
    height: rowHeight,
    marginBottom: (readLineHeight(design) - rowHeight) / 2,
    marginTop: (readLineHeight(design) - rowHeight) / 2 + design.captionGap,
  }

  const chevronTurn = openness.interpolate({
    inputRange: [CLOSED, OPENED],
    outputRange: ['0deg', '180deg'],
  })

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.more, roomForFinger, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={onPress}
      style={pickButtonLook}
    >
      <Text style={styles.moreLabel}>{earlierLabel}</Text>
      {newLabel != null && <Text style={styles.newLabel}>{newLabel}</Text>}

      <Animated.View style={{ transform: [{ rotate: chevronTurn }] }}>
        <ChevronDownIcon color={design.mutedForeground} width={CHEVRON_SIDE} />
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
const CHEVRON_SIDE = 14
const DOT_SIDE = 7
const PRESSED_OPACITY = 0.6

function createStyles(design: Design) {
  const lineHeight = readLineHeight(design)
  const faceSide = pickAvatarSize('md', design)

  const styles = StyleSheet.create({
    feed: {
      width: '100%',
      gap: design.dialogGap + design.actionGap,
    },
    entry: {
      flexDirection: 'row',
      gap: design.dialogGap - design.captionGap / 2,
    },
    body: {
      flex: 1,
      minWidth: 0,
    },
    head: {
      minHeight: readHeadHeight(design),
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    titleLine: {
      flexDirection: 'row',
      gap: design.dialogGap,
    },
    title: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: readTitleHeight(design),
    },
    change: {
      gap: design.captionGap / 2,
    },
    sentence: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight,
    },
    personName: {
      color: design.foreground,
      fontWeight: '500',
    },
    note: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight,
    },
    content: {
      paddingVertical: design.actionGap,
    },
    time: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.captionGap,
      height: lineHeight,
    },
    timeLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    newDot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.primary,
    },
    window: {
      overflow: 'hidden',
    },
    movingHistory: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    // The first line of the words stands beside the middle of the face.
    earlierChange: {
      flexDirection: 'row',
      gap: design.dialogGap,
      minHeight: faceSide + design.dialogGap / 2,
      paddingTop: design.dialogGap / 2 + (faceSide - lineHeight) / 2,
    },
    earlierLine: {
      flex: 1,
      minWidth: 0,
    },
    more: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    moreLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    newLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
