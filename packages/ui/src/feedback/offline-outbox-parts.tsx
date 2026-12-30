// How an offline outbox works. How it looks is in offline-outbox.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SharedWords, SomeWords } from '../design/language'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import {
  type OutboxItem,
  type OutboxOverview,
  readOverview,
  readShownState,
} from './offline-outbox-state'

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

export interface OfflineOutboxProps {
  words?: SomeWords<OutboxWords>
  items: OutboxItem[]
  online: boolean
  layout?: 'list' | 'bar'
  onRetry?: (id: string) => void
  onRemove?: (id: string) => void
  style?: StyleProp<ViewStyle>
}

export function useOutbox({
  items,
  online,
  onRetry,
  onRemove,
  words: passedWords,
}: OfflineOutboxProps) {
  const words = useWords('offlineOutbox', englishWords, passedWords)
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

  function retryAllFailed() {
    retry(retryableItems)
  }

  const rows = items.map(function describeRow(item) {
    const state = readShownState(item, online)
    const stateWords = {
      waiting: words.waiting,
      sending: words.sending,
      sent: words.sent,
      failed: words.notSent,
    }

    function retryOne() {
      retry([item])
    }

    function removeOne() {
      onRemove?.(item.id)
    }

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      state,
      stateWords: stateWords[state],
      canRetry: onRetry != null && retryableItems.includes(item),
      spokenRetry: `${words.tryAgain}, ${item.title}`,
      retry: retryOne,
      canRemove: state == 'waiting' || state == 'failed',
      spokenRemove: `${words.remove}, ${item.title}`,
      remove: removeOne,
    }
  })

  return {
    rows,
    headline,
    detail,
    tryAgainLabel: words.tryAgain,
    canRetryAll: onRetry != null && retryableItems.length > 0,
    retryAllFailed,
    hasRemove: onRemove != null,
    isDone: overview.status == 'sent' || overview.status == 'empty',
  }
}

interface OutboxBoxProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface OutboxHeadlineProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

interface OutboxBeadSlotProps extends OutboxBoxProps {
  spokenLabel: string
}

interface OutboxPressProps extends OutboxBoxProps {
  spokenLabel: string
  onPress: () => void
}

// A screen reader hears it when it changes.
export function OutboxHeadline({ style, children }: OutboxHeadlineProps) {
  return (
    <Text accessibilityLiveRegion="polite" style={style}>
      {children}
    </Text>
  )
}

export function OutboxList({ style, children }: OutboxBoxProps) {
  return (
    <View role="list" style={style}>
      {children}
    </View>
  )
}

export function OutboxRow({ style, children }: OutboxBoxProps) {
  return (
    <View role="listitem" style={style}>
      {children}
    </View>
  )
}

export function OutboxBeadSlot({
  spokenLabel,
  style,
  children,
}: OutboxBeadSlotProps) {
  return (
    <View accessible accessibilityLabel={spokenLabel} role="img" style={style}>
      {children}
    </View>
  )
}

export function OutboxPress({
  spokenLabel,
  onPress,
  style,
  children,
}: OutboxPressProps) {
  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

interface OutboxFoldProps {
  folded: boolean
  children: ReactNode
}

const FOLD_MILLISECONDS = 420
const LANDING_MILLISECONDS = 800

// Waits for the last bead to land, then closes. Once closed, nothing is left
// for the keyboard or a screen reader.
export function OutboxFold({ folded, children }: OutboxFoldProps) {
  const timeScale = useTimeScale()
  const [isGone, setIsGone] = useState(folded)
  const [height, setHeight] = useState(0)
  const openness = useAnimatedValue(Number(folded == false))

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
        styles.fold,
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

const styles = StyleSheet.create({
  fold: {
    overflow: 'hidden',
  },
})
