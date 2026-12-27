import { type ComponentRef, useEffect, useLayoutEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  useAnimatedValue,
  View,
  type ViewProps,
} from 'react-native'
import type { EventHandle } from './day-agenda-drag'
import type { AgendaEvent, AgendaGrip } from './day-agenda-places'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export interface AgendaLabels {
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
  stepCount: number
  labels: AgendaLabels
  hintId: string
  describeTouches: (event: AgendaEvent, grip: AgendaGrip) => BlockTouches
  onWebClick: (id: string) => void
  onPress: (id: string) => void
  onStep: (handle: EventHandle, steps: number) => void
  onCancel: () => void
}

const SETTLE_MILLISECONDS = 220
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
  stepCount,
  labels,
  hintId,
  describeTouches,
  onWebClick,
  onPress,
  onStep,
  onCancel,
}: AgendaBlockProps) {
  const looks = useLooks(describeBlockLooks)
  const blockRef = useRef<ComponentRef<typeof View>>(null)
  const isHeld = heldGrip != null
  const placeStyle = useBlockPlace(frame, isHeld)
  const variantLooks = pickVariantLooks(event, isPast, looks)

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
    accessibilityActions: listActions({ isChangeable, isPressable, labels }),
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
        looks.place,
        isAtDayEdge == false && looks.placeBesideOther,
        placeStyle,
        isHeld && looks.heldPlace,
      ]}
    >
      <View
        accessibilityLabel={spokenWords}
        accessible
        aria-describedby={pickHintId(isChangeable, hintId)}
        ref={blockRef}
        style={[
          looks.block,
          variantLooks.block,
          isTouchable && looks.touchable,
          isHeld && looks.heldBlock,
        ]}
        {...(isTouchable && buttonParts)}
      >
        <View style={[looks.bar, variantLooks.bar]} />

        <View
          aria-hidden
          style={[
            looks.words,
            hasRoomAbove && looks.wordsWithRoom,
            hasTimeLine == false && looks.wordsInOneLine,
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
            style={[looks.title, variantLooks.title]}
          >
            {event.title}
          </Text>

          {(hasTimeLine || hasRoomBeside) && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[looks.detail, variantLooks.detail]}
            >
              {isNarrow && startWords}
              {isNarrow == false && timeWords}
            </Text>
          )}

          {hasDescription && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[looks.detail, variantLooks.detail]}
            >
              {event.description}
            </Text>
          )}
        </View>
      </View>

      {isChangeable && (
        <View
          accessibilityLabel={`${labels.end}, ${event.title}`}
          accessibilityRole="adjustable"
          accessibilityValue={describeEnd(event.to, endWords)}
          accessible={Platform.OS == 'web'}
          importantForAccessibility="no"
          onKeyDown={handleGripKeyDown}
          style={[looks.grip, { height: gripHeight }, RESIZE_CURSOR]}
          tabIndex={0}
          {...describeTouches(event, 'end')}
        >
          {hasRoomAbove && (
            <View
              pointerEvents="none"
              style={[looks.gripSign, variantLooks.gripSign]}
            />
          )}
        </View>
      )}
    </Animated.View>
  )
}

// A held event is where the finger is. One that was let go, or was moved by the
// app, goes to its place.
function useBlockPlace(frame: BlockFrame, isHeld: boolean) {
  const isMotionReduced = useReducedMotion()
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
          duration: pickMotionMilliseconds(
            isMotionReduced,
            SETTLE_MILLISECONDS,
          ),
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
      isMotionReduced,
      top,
      height,
      start,
      share,
    ],
  )

  useEffect(
    function liftBlock() {
      const lifting = Animated.timing(scale, {
        toValue: pickScale(isHeld),
        duration: pickMotionMilliseconds(isMotionReduced, 140),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      lifting.start()
    },
    [isHeld, isMotionReduced, scale],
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
    return { min: 0, max: 1440, now: minute, text: words }
  }

  return { text: words }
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
  labels: AgendaLabels
}

function listActions({ isChangeable, isPressable, labels }: ActionChoice) {
  const actions = []

  if (isPressable) {
    actions.push({ name: 'activate' })
  }

  if (isChangeable) {
    actions.push(
      { name: 'moveEarlier', label: labels.moveEarlier },
      { name: 'moveLater', label: labels.moveLater },
      { name: 'shorten', label: labels.shorten },
      { name: 'lengthen', label: labels.lengthen },
    )
  }

  return actions
}

type BlockLooks = ReturnType<typeof describeBlockLooks>

function pickVariantLooks(
  event: AgendaEvent,
  isPast: boolean,
  looks: BlockLooks,
) {
  if (event.variant == 'primary' && isPast == false) {
    return {
      block: looks.primaryBlock,
      bar: looks.noBar,
      title: looks.primaryTitle,
      detail: looks.primaryDetail,
      gripSign: looks.primaryGripSign,
    }
  }

  const title = isPast && looks.pastTitle

  if (event.variant == 'outline') {
    return {
      block: looks.outlineBlock,
      bar: looks.noBar,
      title,
      detail: null,
      gripSign: null,
    }
  }

  return {
    block: null,
    bar: isPast && looks.pastBar,
    title,
    detail: null,
    gripSign: null,
  }
}

function describeBlockLooks(theme: Theme) {
  const radius = Math.min(theme.radiusMedium, 8)

  const looks = StyleSheet.create({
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
      backgroundColor: theme.secondary,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    heldBlock: {
      boxShadow: `0 0 0 1px ${theme.input}, ${theme.panelShadow}`,
    },
    primaryBlock: {
      backgroundColor: theme.primary,
    },
    outlineBlock: {
      borderWidth: 1,
      borderColor: theme.input,
      backgroundColor: theme.background,
    },
    bar: {
      width: 3,
      marginVertical: 3,
      marginStart: 3,
      borderRadius: 1.5,
      backgroundColor: theme.primary,
    },
    pastBar: {
      backgroundColor: theme.switchTrack,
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
      color: theme.foreground,
      fontSize: 12.5,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    pastTitle: {
      color: theme.mutedForeground,
      fontWeight: '500',
    },
    primaryTitle: {
      color: theme.primaryForeground,
    },
    detail: {
      color: theme.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 15,
    },
    primaryDetail: {
      color: theme.primarySoftForeground,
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
      backgroundColor: theme.switchTrack,
    },
    primaryGripSign: {
      backgroundColor: theme.primarySoftForeground,
      opacity: 0.5,
    },
  })

  return looks
}

prepareLooks(describeBlockLooks)
