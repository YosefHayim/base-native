import { type ComponentRef, useEffect, useLayoutEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  View,
  type ViewProps,
} from 'react-native'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import type { EventHandle } from './day-agenda-drag'
import { type DayAgendaLooks, useDayAgendaLooks } from './day-agenda-looks'
import type { AgendaEvent, AgendaGrip } from './day-agenda-places'
import type { AgendaWords } from './day-agenda-words'

interface BlockTouches {
  onStartShouldSetResponder: () => boolean
  onResponderGrant: (event: GestureResponderEvent) => void
  onResponderMove: (event: GestureResponderEvent) => void
  onResponderRelease: (event: GestureResponderEvent) => void
  onResponderTerminate: () => void
  onResponderTerminationRequest: () => boolean
}

export interface BlockFrame {
  top: number
  height: number
  start: number
  share: number
}

interface AgendaBlockProps {
  event: AgendaEvent
  frame: BlockFrame
  timeWords: string
  startWords: string
  endWords: string
  heldGrip: AgendaGrip | null
  isPast: boolean
  isChangeable: boolean
  isPressable: boolean
  isGap: boolean
  isFocused: boolean
  stepCount: number
  words: AgendaWords
  hintId: string
  describeTouches: (event: AgendaEvent, grip: AgendaGrip) => BlockTouches
  onWebClick: (id: string) => void
  onPress: (id: string) => void
  onStep: (handle: EventHandle, steps: number) => void
  onCancel: () => void
}

const SETTLE_MILLISECONDS = 220
// The gap has to keep up with the finger from step to step.
const GAP_MILLISECONDS = 90
const LIFT_SCALE = 1.02
export const BLOCK_GAP = 2
// Two lines of words are 31 high, and need a little air above and below.
const TIME_LINE_HEIGHT = 36
const DESCRIPTION_HEIGHT = 54
const ROOM_ABOVE_HEIGHT = 44
const LONGEST_GRIP = 16

// React Native knows only the pointing hand. A browser has a mark for edges.
const RESIZE_CURSOR: object = Platform.select({
  web: { cursor: 'ns-resize' },
  default: {},
})

export function AgendaBlock({
  event,
  frame,
  timeWords,
  startWords,
  endWords,
  heldGrip,
  isPast,
  isChangeable,
  isPressable,
  isGap,
  isFocused,
  stepCount,
  words,
  hintId,
  describeTouches,
  onWebClick,
  onPress,
  onStep,
  onCancel,
}: AgendaBlockProps) {
  const styles = useDayAgendaLooks()
  const blockRef = useRef<ComponentRef<typeof View>>(null)
  const isHeld = heldGrip != null && isGap == false
  const placeStyle = useBlockPlace(frame, isHeld, pickSettleTime(isGap))
  const variantLooks = pickVariantLooks(event, isPast, styles)

  const innerHeight = frame.height - BLOCK_GAP
  const hasTimeLine = innerHeight >= TIME_LINE_HEIGHT
  const hasDescription =
    innerHeight >= DESCRIPTION_HEIGHT && event.description != null
  const hasRoomBeside = hasTimeLine == false && frame.share == 1
  const isNarrow = frame.share < 0.45
  const hasRoomAbove = innerHeight >= ROOM_ABOVE_HEIGHT
  const isAtDayEdge = frame.start + frame.share > 0.999
  const gripHeight = Math.min(LONGEST_GRIP, innerHeight / 3)

  const spokenWords = [event.title, timeWords, event.description]
    .filter(function isSaid(words) {
      return words != null && words != ''
    })
    .join(', ')

  // An event that passes another one changes its place in the page, and a
  // browser drops the focus on the way.
  useLayoutEffect(
    function keepFocus() {
      if (stepCount > 0 && Platform.OS == 'web') {
        blockRef.current?.focus()
      }
    },
    [stepCount],
  )

  useLayoutEffect(
    function takeFocus() {
      if (isFocused && Platform.OS == 'web') {
        blockRef.current?.focus()
      }
    },
    [isFocused],
  )

  function handleKeyDown(keyEvent: KeyDownEvent) {
    const { key, shiftKey } = keyEvent.nativeEvent
    const steps = readKeySteps(key)

    if (key == 'Escape') {
      onCancel()
      return
    }

    // A browser turns these keys into a click by itself.
    if (Platform.OS != 'web' && (key == 'Enter' || key == ' ')) {
      onPress(event.id)
      return
    }

    if (steps == 0 || isChangeable == false) {
      return
    }

    // The arrow keys would also scroll the page.
    keyEvent.preventDefault()

    if (shiftKey) {
      onStep({ id: event.id, grip: 'end' }, steps)
      return
    }

    onStep({ id: event.id, grip: 'all' }, steps)
  }

  function handleGripKeyDown(keyEvent: KeyDownEvent) {
    const steps = readKeySteps(keyEvent.nativeEvent.key)

    if (steps != 0) {
      keyEvent.preventDefault()
      onStep({ id: event.id, grip: 'end' }, steps)
    }
  }

  function handleAccessibilityAction(actionEvent: AccessibilityActionEvent) {
    switch (actionEvent.nativeEvent.actionName) {
      case 'activate':
        onPress(event.id)
        return

      case 'moveEarlier':
        onStep({ id: event.id, grip: 'all' }, -1)
        return

      case 'moveLater':
        onStep({ id: event.id, grip: 'all' }, 1)
        return

      case 'shorten':
        onStep({ id: event.id, grip: 'end' }, -1)
        return

      case 'lengthen':
        onStep({ id: event.id, grip: 'end' }, 1)
    }
  }

  function handleWebClick() {
    onWebClick(event.id)
  }

  const isTouchable = isChangeable || isPressable
  const webClicks = { onClick: handleWebClick }
  const buttonParts: ViewProps = {
    accessibilityActions: listActions({ isChangeable, isPressable, words }),
    accessibilityRole: 'button',
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    tabIndex: 0,
    ...describeTouches(event, 'all'),
    ...(Platform.OS == 'web' && webClicks),
  }

  return (
    <Animated.View
      style={[
        styles.place,
        isAtDayEdge == false && styles.placeBesideOther,
        placeStyle,
        isHeld && styles.heldPlace,
      ]}
    >
      <View
        accessibilityLabel={spokenWords}
        accessible
        aria-describedby={pickHintId(isChangeable, hintId)}
        ref={blockRef}
        style={[
          styles.block,
          variantLooks.block,
          isTouchable && styles.touchable,
          isHeld && styles.heldBlock,
          isGap && styles.gapBlock,
        ]}
        {...(isTouchable && buttonParts)}
      >
        {isGap && (
          <Text
            aria-hidden
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
            style={styles.gapTime}
          >
            {isNarrow && startWords}
            {isNarrow == false && timeWords}
          </Text>
        )}

        <View style={[styles.bar, variantLooks.bar, isGap && styles.unseen]} />

        <View
          aria-hidden
          style={[
            styles.words,
            hasRoomAbove && styles.wordsWithRoom,
            hasTimeLine == false && styles.wordsInOneLine,
            isGap && styles.unseen,
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
            style={[styles.title, variantLooks.title]}
          >
            {event.title}
          </Text>

          {(hasTimeLine || hasRoomBeside) && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.detail, variantLooks.detail]}
            >
              {isNarrow && startWords}
              {isNarrow == false && timeWords}
            </Text>
          )}

          {hasDescription && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.detail, variantLooks.detail]}
            >
              {event.description}
            </Text>
          )}
        </View>
      </View>

      {isChangeable && isGap == false && (
        <View
          accessibilityLabel={`${words.end}, ${event.title}`}
          accessibilityRole="adjustable"
          {...describeEnd(event.to, endWords)}
          accessible={Platform.OS == 'web'}
          importantForAccessibility="no"
          onKeyDown={handleGripKeyDown}
          style={[styles.grip, { height: gripHeight }, RESIZE_CURSOR]}
          tabIndex={0}
          {...describeTouches(event, 'end')}
        >
          {hasRoomAbove && (
            <View
              pointerEvents="none"
              style={[styles.gripSign, variantLooks.gripSign]}
            />
          )}
        </View>
      )}
    </Animated.View>
  )
}

// A held event is where the finger is. One that was let go, or was moved by the
// app, goes to its place.
function useBlockPlace(
  frame: BlockFrame,
  isHeld: boolean,
  settleMilliseconds: number,
) {
  const timeScale = useTimeScale()
  const top = useAnimatedValue(frame.top)
  const height = useAnimatedValue(frame.height)
  const start = useAnimatedValue(frame.start)
  const share = useAnimatedValue(frame.share)
  const scale = useAnimatedValue(1)

  useLayoutEffect(
    function goToPlace() {
      if (isHeld) {
        top.setValue(frame.top)
        height.setValue(frame.height)
        return
      }

      function settle(place: Animated.Value, toValue: number) {
        return Animated.timing(place, {
          toValue,
          duration: settleMilliseconds * timeScale,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        })
      }

      const settling = Animated.parallel([
        settle(top, frame.top),
        settle(height, frame.height),
        settle(start, frame.start),
        settle(share, frame.share),
      ])

      settling.start()
    },
    [
      frame.top,
      frame.height,
      frame.start,
      frame.share,
      isHeld,
      top,
      height,
      start,
      share,
      timeScale,
      settleMilliseconds,
    ],
  )

  useEffect(
    function liftBlock() {
      const lifting = Animated.timing(scale, {
        toValue: pickScale(isHeld),
        duration: 140 * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      lifting.start()
    },
    [isHeld, scale, timeScale],
  )

  return {
    top,
    height,
    start: start.interpolate(SHARE_TO_PERCENT),
    width: share.interpolate(SHARE_TO_PERCENT),
    transform: [{ scale }],
  }
}

const SHARE_TO_PERCENT = { inputRange: [0, 1], outputRange: ['0%', '100%'] }

function pickSettleTime(isGap: boolean): number {
  if (isGap) {
    return GAP_MILLISECONDS
  }

  return SETTLE_MILLISECONDS
}

function pickScale(isHeld: boolean): number {
  if (isHeld) {
    return LIFT_SCALE
  }

  return 1
}

function pickHintId(isChangeable: boolean, hintId: string) {
  if (isChangeable) {
    return hintId
  }

  return undefined
}

function describeEnd(minute: number, words: string) {
  if (Platform.OS == 'web') {
    return {
      'aria-valuemin': 0,
      'aria-valuemax': 1440,
      'aria-valuenow': minute,
      'aria-valuetext': words,
    }
  }

  return { 'aria-valuetext': words }
}

export function readKeySteps(key: string): number {
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return 1

    case 'ArrowUp':
    case 'ArrowLeft':
      return -1

    default:
      return 0
  }
}

interface ActionChoice {
  isChangeable: boolean
  isPressable: boolean
  words: AgendaWords
}

function listActions({ isChangeable, isPressable, words }: ActionChoice) {
  const actions = []

  if (isPressable) {
    actions.push({ name: 'activate' })
  }

  if (isChangeable) {
    actions.push(
      { name: 'moveEarlier', label: words.moveEarlier },
      { name: 'moveLater', label: words.moveLater },
      { name: 'shorten', label: words.shorten },
      { name: 'lengthen', label: words.lengthen },
    )
  }

  return actions
}

function pickVariantLooks(
  event: AgendaEvent,
  isPast: boolean,
  styles: DayAgendaLooks,
) {
  if (event.variant == 'primary' && isPast == false) {
    return {
      block: styles.primaryBlock,
      bar: styles.noBar,
      title: styles.primaryTitle,
      detail: styles.primaryDetail,
      gripSign: styles.primaryGripSign,
    }
  }

  const title = isPast && styles.pastTitle

  if (event.variant == 'outline') {
    return {
      block: styles.outlineBlock,
      bar: styles.noBar,
      title,
      detail: null,
      gripSign: null,
    }
  }

  return {
    block: null,
    bar: isPast && styles.pastBar,
    title,
    detail: null,
    gripSign: null,
  }
}
