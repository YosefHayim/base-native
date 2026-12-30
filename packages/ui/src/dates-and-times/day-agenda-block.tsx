import { type ComponentRef, useEffect, useLayoutEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import type { EventHandle } from './day-agenda-drag'
import type { AgendaEvent, AgendaGrip } from './day-agenda-places'

export interface AgendaWords {
  add: string
  end: string
  moveEarlier: string
  moveLater: string
  shorten: string
  lengthen: string
  keyboardHint: string
}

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
const BLOCK_GAP = 2
const LANE_GAP = 3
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
  const styles = useStyles(describeBlockLooks)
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

type BlockLooks = ReturnType<typeof describeBlockLooks>

function pickVariantLooks(
  event: AgendaEvent,
  isPast: boolean,
  styles: BlockLooks,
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

function describeBlockLooks(design: Design) {
  const radius = Math.min(design.radiusMedium, 8)

  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      paddingBottom: BLOCK_GAP,
    },
    placeBesideOther: {
      paddingEnd: LANE_GAP,
    },
    heldPlace: {
      zIndex: 2,
    },
    block: {
      flex: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    heldBlock: {
      boxShadow: `0 0 0 1px ${design.border}, ${design.panelShadow}`,
    },
    // A place cut into the day, waiting for the event that is in a hand.
    gapBlock: {
      alignItems: 'center',
      justifyContent: 'flex-end',
      borderWidth: 0,
      backgroundColor: design.accent,
      boxShadow: `inset 0 0 0 1.5px ${design.input}, inset 0 3px 6px rgba(0, 0, 0, 0.14)`,
    },
    gapTime: {
      paddingHorizontal: 10,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    unseen: {
      display: 'none',
    },
    primaryBlock: {
      backgroundColor: design.primary,
    },
    outlineBlock: {
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    bar: {
      width: 3,
      marginVertical: 3,
      marginStart: 3,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    pastBar: {
      backgroundColor: design.switchTrack,
    },
    noBar: {
      width: 0,
    },
    words: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    wordsWithRoom: {
      justifyContent: 'flex-start',
      paddingTop: 5,
    },
    wordsInOneLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 6,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 12.5,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    pastTitle: {
      color: design.mutedForeground,
      fontWeight: '500',
    },
    primaryTitle: {
      color: design.primaryForeground,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 15,
    },
    primaryDetail: {
      color: design.primarySoftForeground,
    },
    grip: {
      position: 'absolute',
      bottom: BLOCK_GAP,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 3,
      borderRadius: radius,
      cursor: 'pointer',
      userSelect: 'none',
    },
    gripSign: {
      width: 18,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
    },
    primaryGripSign: {
      backgroundColor: design.primarySoftForeground,
      opacity: 0.5,
    },
  })

  return styles
}

prepareStyles(describeBlockLooks)
