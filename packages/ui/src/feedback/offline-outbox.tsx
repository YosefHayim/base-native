import { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { BeadFace, OutboxLine } from './offline-outbox-line'
import {
  type OutboxItem,
  type OutboxOverview,
  readOverview,
  readShownState,
} from './offline-outbox-state'

export type { OutboxItem, OutboxState } from './offline-outbox-state'

interface OutboxWords extends Pick<SharedWords, 'tryAgain'> {
  offline: string
  sending: string
  waiting: string
  sent: string
  notSent: string
  nothingToSend: string
  waitingCount: (count: number) => string
  notSentCount: (count: number) => string
  allSent: (count: number) => string
  remove: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    offlineOutbox: OutboxWords
  }
}

const englishWords = {
  offline: 'Offline',
  sending: 'Sending',
  waiting: 'Waiting',
  sent: 'Sent',
  notSent: 'Not sent',
  nothingToSend: 'Nothing to send',
  waitingCount: function countWaiting(count: number) {
    return `${count} waiting`
  },
  notSentCount: function countFailed(count: number) {
    return `${count} not sent`
  },
  allSent: function countSent(count: number) {
    return `All ${count} sent`
  },
  // Only heard, with a screen reader.
  remove: 'Remove',
}

interface OfflineOutboxProps {
  offlineLabel?: string
  sendingLabel?: string
  waitingLabel?: string
  sentLabel?: string
  failedLabel?: string
  retryLabel?: string
  removeLabel?: string
  emptyLabel?: string
  waitingCountLabel?: (count: number) => string
  failedCountLabel?: (count: number) => string
  allSentLabel?: (count: number) => string
  items: OutboxItem[]
  online: boolean
  layout?: 'list' | 'bar'
  onRetry?: (id: string) => void
  onRemove?: (id: string) => void
  style?: StyleProp<ViewStyle>
}

export function OfflineOutbox({
  items,
  online,
  layout = 'list',
  onRetry,
  onRemove,
  style,
  offlineLabel,
  sendingLabel,
  waitingLabel,
  sentLabel,
  failedLabel,
  retryLabel,
  removeLabel,
  emptyLabel,
  waitingCountLabel,
  failedCountLabel,
  allSentLabel,
}: OfflineOutboxProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('offlineOutbox', englishWords, {
    offline: offlineLabel,
    sending: sendingLabel,
    waiting: waitingLabel,
    sent: sentLabel,
    notSent: failedLabel,
    tryAgain: retryLabel,
    remove: removeLabel,
    nothingToSend: emptyLabel,
    waitingCount: waitingCountLabel,
    notSentCount: failedCountLabel,
    allSent: allSentLabel,
  })
  const overview = readOverview(items, online)
  const headline = pickHeadline(overview, words)
  const detail = pickDetail(overview, words)
  const [retriedItems, setRetriedItems] = useState<OutboxItem[]>([])

  useSpokenOnIos(headline)

  // An item is asked for once. The app's next change to it is a new object,
  // which offers the retry again.
  const retryableItems = items.filter(function canRetry(item) {
    return item.state == 'failed' && retriedItems.includes(item) == false
  })

  // A busy phone can hand over two presses before the first one is drawn, while
  // the button is still there.
  const hasAsked = useRef(false)

  useEffect(function acceptTheNextRetry() {
    hasAsked.current = false
  })

  function retry(askedItems: OutboxItem[]) {
    if (onRetry == null || hasAsked.current) {
      return
    }

    hasAsked.current = true
    setRetriedItems([...retriedItems, ...askedItems])

    for (const item of askedItems) {
      onRetry(item.id)
    }
  }

  const headlineText = (
    <View style={looks.heading}>
      <Text accessibilityLiveRegion="polite" style={looks.headline}>
        {headline}
      </Text>
      {detail != '' && <Text style={looks.detail}>{detail}</Text>}
    </View>
  )

  if (layout == 'bar') {
    return (
      <View style={[looks.frame, looks.bar, style]}>
        <View style={looks.barLine}>
          <OutboxLine items={items} online={online} />
        </View>
        {headlineText}
        {onRetry != null && retryableItems.length > 0 && (
          <Action
            label={words.tryAgain}
            onPress={function retryAllFailed() {
              retry(retryableItems)
            }}
          />
        )}
      </View>
    )
  }

  return (
    <View style={[looks.frame, looks.list, style]}>
      {headlineText}
      <OutboxLine items={items} online={online} />

      <Fold folded={overview.status == 'sent' || overview.status == 'empty'}>
        <View role="list" style={looks.rows}>
          {items.map(function drawRow(item) {
            const state = readShownState(item, online)
            const stateWords = {
              waiting: words.waiting,
              sending: words.sending,
              sent: words.sent,
              failed: words.notSent,
            }
            const canRemove = state == 'waiting' || state == 'failed'

            return (
              <View key={item.id} role="listitem" style={looks.row}>
                <View
                  accessible
                  accessibilityLabel={stateWords[state]}
                  role="img"
                  style={looks.rowBead}
                >
                  <BeadFace state={state} />
                </View>

                <View style={looks.rowWords}>
                  <Text style={looks.title}>{item.title}</Text>
                  <View style={looks.secondLine}>
                    {state == 'failed' && (
                      <Text style={[looks.state, looks.failed]}>
                        {stateWords[state]}
                      </Text>
                    )}

                    {onRetry != null && retryableItems.includes(item) && (
                      <Action
                        label={words.tryAgain}
                        spokenLabel={`${words.tryAgain}, ${item.title}`}
                        onPress={function retryOne() {
                          retry([item])
                        }}
                      />
                    )}

                    {item.description != null && state != 'failed' && (
                      <Text style={looks.description}>{item.description}</Text>
                    )}

                    {item.description == null && state != 'failed' && (
                      <Text style={looks.description}>{stateWords[state]}</Text>
                    )}
                  </View>
                </View>

                {onRemove != null && (
                  <View style={looks.removeSlot}>
                    {canRemove && (
                      <RemoveCross
                        spokenLabel={`${words.remove}, ${item.title}`}
                        onPress={function removeOne() {
                          onRemove(item.id)
                        }}
                      />
                    )}
                  </View>
                )}
              </View>
            )
          })}
        </View>
      </Fold>
    </View>
  )
}

interface ActionProps {
  label: string
  spokenLabel?: string
  onPress: () => void
}

// The press area is 44 high, the pill inside it stays as low as a text line.
function Action({ label, spokenLabel = label, onPress }: ActionProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={looks.actionArea}
    >
      <View style={looks.action}>
        <Text style={looks.actionWords}>{label}</Text>
      </View>
    </Pressable>
  )
}

interface RemoveCrossProps {
  spokenLabel: string
  onPress: () => void
}

function RemoveCross({ spokenLabel, onPress }: RemoveCrossProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={looks.removeSlot}
    >
      <Svg height={12} viewBox="0 0 12 12" width={12}>
        <Path
          d="M2 2 L10 10 M10 2 L2 10"
          stroke={design.mutedForeground}
          strokeLinecap="round"
          strokeWidth={1.5}
        />
      </Svg>
    </Pressable>
  )
}

interface FoldProps {
  folded: boolean
  children: React.ReactNode
}

const FOLD_MILLISECONDS = 420
const LANDING_MILLISECONDS = 800

// Waits for the last bead to land, then closes. Once closed, nothing is left
// for the keyboard or a screen reader.
function Fold({ folded, children }: FoldProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [isGone, setIsGone] = useState(folded)
  const [height, setHeight] = useState(0)
  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(folded == false))
  })

  if (folded == false && isGone) {
    setIsGone(false)
  }

  useEffect(
    function foldRows() {
      let landingMilliseconds = 0

      if (folded) {
        landingMilliseconds = LANDING_MILLISECONDS * timeScale
      }

      const folding = Animated.timing(openness, {
        toValue: Number(folded == false),
        delay: landingMilliseconds,
        duration: FOLD_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      folding.start(function forgetFoldedRows({ finished }) {
        if (finished && folded) {
          setIsGone(true)
        }
      })

      return function stopFolding() {
        folding.stop()
      }
    },
    [folded, openness, timeScale],
  )

  if (isGone) {
    return null
  }

  function measureRows(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  const foldingHeight = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height],
  })

  return (
    <Animated.View
      style={[
        looks.fold,
        { opacity: openness },
        height > 0 && { height: foldingHeight },
      ]}
    >
      <View onLayout={measureRows}>{children}</View>
    </Animated.View>
  )
}

// Android and the web read the live region. iPhone has to be told.
function useSpokenOnIos(headline: string) {
  const spokenHeadline = useRef(headline)

  useEffect(
    function speakNewHeadline() {
      if (Platform.OS != 'ios' || spokenHeadline.current == headline) {
        return
      }

      spokenHeadline.current = headline
      AccessibilityInfo.announceForAccessibility(headline)
    },
    [headline],
  )
}

function pickHeadline(overview: OutboxOverview, words: OutboxWords) {
  switch (overview.status) {
    case 'empty':
      return words.nothingToSend

    case 'offline':
      return words.offline

    case 'sending':
      return words.sending

    case 'failed':
      return words.notSentCount(overview.failedCount)

    case 'sent':
      return words.allSent(overview.totalCount)
  }
}

function pickDetail(overview: OutboxOverview, words: OutboxWords) {
  const isStillGoing =
    overview.status == 'offline' || overview.status == 'sending'

  if (isStillGoing && overview.pendingCount > 0) {
    return words.waitingCount(overview.pendingCount)
  }

  if (isStillGoing) {
    return words.notSentCount(overview.failedCount)
  }

  return ''
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    list: {
      padding: design.dialogPadding,
      gap: 8,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 52,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    barLine: {
      width: 128,
      marginHorizontal: 6,
    },
    heading: {
      flexGrow: 1,
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: 8,
    },
    headline: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    fold: {
      overflow: 'hidden',
    },
    rows: {
      paddingTop: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 60,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    rowBead: {
      width: 16,
    },
    rowWords: {
      flex: 1,
      gap: 2,
      paddingVertical: 8,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    secondLine: {
      minHeight: 22,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    description: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
    state: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    failed: {
      color: design.destructiveInk,
    },
    actionArea: {
      height: 44,
      justifyContent: 'center',
    },
    action: {
      height: 24,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderRadius: design.radiusLarge,
      backgroundColor: design.primary,
    },
    actionWords: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    removeSlot: {
      width: 44,
      height: 44,
      marginEnd: -12,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
