import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  I18nManager,
  Platform,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from './design-provider'
import { useDirection } from './direction'
import { Icon } from './icon'
import { CloseMark } from './marks'
import { Fold } from './swipe-reply-fold'
import {
  isPullStart,
  REPLY_DISTANCE,
  readPull,
  willReply,
} from './swipe-reply-pull'
import { Text } from './text'
import { watchHeldClicks } from './thumb-menu-page'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    swipeReply: SwipeReplyWords
  }
}

interface SwipeReplyWords {
  stopReplying: string
}

const englishWords = {
  // Only heard, with a screen reader.
  stopReplying: 'Do not reply to this',
}

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface SwipeReplyProps {
  children: ReactNode
  onReply: () => void
  label: string
  align?: 'start' | 'end'
  // The moment a small tick in the hand belongs to.
  onReady?: () => void
  // Without it, your screen needs another way to reply for a mouse and a
  // keyboard.
  showButton?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SwipeReply({
  children,
  onReply,
  label,
  align = 'start',
  onReady,
  showButton: hasButton = true,
  disabled = false,
  style,
}: SwipeReplyProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const [isButtonShown, setIsButtonShown] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const firstTouch = useRef({ pageX: 0, pageY: 0 })
  const wasPulled = useRef(false)
  const place = useRef<ViewInstance>(null)

  // A mouse that lets go of a pulled message presses it too.
  useEffect(function blockPressAfterPull() {
    return watchHeldClicks(place.current, wasPulled)
  }, [])

  const [pull] = useState(function createPull() {
    return new Animated.Value(0)
  })
  const [tick] = useState(function createTick() {
    return new Animated.Value(0)
  })

  let direction = 1

  if (isRightToLeft) {
    direction = -1
  }

  // Asked on the way down, only to remember where the finger came down.
  function rememberFirstTouch(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    firstTouch.current = { pageX, pageY }
    wasPulled.current = false

    return false
  }

  function readMovedRight(event: GestureResponderEvent) {
    return event.nativeEvent.pageX - firstTouch.current.pageX
  }

  function canTakeMove(event: GestureResponderEvent) {
    if (disabled) {
      return false
    }

    return isPullStart({
      movedRight: readMovedRight(event),
      movedDown: event.nativeEvent.pageY - firstTouch.current.pageY,
      isRightToLeft,
    })
  }

  function readPulled(event: GestureResponderEvent) {
    return readPull({ movedRight: readMovedRight(event), isRightToLeft })
  }

  function followFinger(event: GestureResponderEvent) {
    const pulled = readPulled(event)
    const isNowReady = willReply(pulled)

    wasPulled.current = true
    pull.setValue(pulled)
    hideButton()

    if (isNowReady == isReady) {
      return
    }

    setIsReady(isNowReady)
    settle(tick, Number(isNowReady), isMotionReduced)

    if (isNowReady) {
      vibrate('tick')
      onReady?.()
    }
  }

  function goBack() {
    setIsReady(false)
    settle(pull, 0, isMotionReduced)
    settle(tick, 0, isMotionReduced)
  }

  function letGo(event: GestureResponderEvent) {
    const isFarEnough = willReply(readPulled(event))

    goBack()

    if (isFarEnough) {
      onReply()
    }
  }

  function showButton() {
    setIsButtonShown(true)
  }

  // A finger pulls the message instead, and the button would lie on the words.
  function showButtonToMouse(event: PointerEvent) {
    if (event.nativeEvent.pointerType == 'mouse') {
      showButton()
    }
  }

  function hideButton() {
    setIsButtonShown(false)
  }

  const pullTouches = {
    onStartShouldSetResponderCapture: rememberFirstTouch,
    onMoveShouldSetResponder: canTakeMove,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: goBack,
    onResponderTerminationRequest: keepTouch,
  }

  const mouseWatchers = {
    onPointerEnter: showButtonToMouse,
    onPointerLeave: hideButton,
  }

  return (
    <View
      ref={place}
      accessibilityActions={[{ name: 'reply', label }]}
      onAccessibilityAction={onReply}
      style={[looks.outside, style]}
      {...pullTouches}
      {...(Platform.OS == 'web' && mouseWatchers)}
    >
      <Animated.View
        aria-hidden={true}
        pointerEvents="none"
        style={[looks.markPlace, describeMark(pull, direction)]}
      >
        <View style={looks.mark}>
          <Icon color={design.mutedForeground} name="undo" width={MARK_ICON} />
        </View>

        <Animated.View
          style={[looks.mark, looks.readyMark, describeTick(tick)]}
        >
          <Icon
            color={design.primaryForeground}
            name="undo"
            width={MARK_ICON}
          />
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={{
          transform: [{ translateX: Animated.multiply(pull, direction) }],
        }}
      >
        {children}
      </Animated.View>

      {hasButton && (
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          disabled={disabled}
          onBlur={hideButton}
          onFocus={showButton}
          onPress={onReply}
          style={[
            looks.button,
            align == 'start' && looks.buttonAtEnd,
            align == 'end' && looks.buttonAtStart,
            isButtonShown && disabled == false && looks.buttonShown,
          ]}
        >
          <Icon color={design.mutedForeground} name="undo" width={MARK_ICON} />
        </Pressable>
      )}
    </View>
  )
}

export interface QuotedMessage {
  name: string
  text: string
}

interface ReplyQuoteProps {
  // Nothing folds the quote away.
  message: QuotedMessage | null
  variant?: 'secondary' | 'primary'
  picture?: ReactNode
  onPress?: () => void
  onClose?: () => void
  closeLabel?: string
  style?: StyleProp<ViewStyle>
}

export function ReplyQuote({
  message,
  variant = 'secondary',
  picture,
  onPress,
  onClose,
  closeLabel,
  style,
}: ReplyQuoteProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('swipeReply', englishWords, {
    stopReplying: closeLabel,
  })

  // The last one stays drawn while it folds away.
  const [drawnMessage, setDrawnMessage] = useState(message)

  if (message != null && message != drawnMessage) {
    setDrawnMessage(message)
  }

  const isOnPrimary = variant == 'primary'
  const shownMessage = message ?? drawnMessage

  return (
    <Fold open={message != null}>
      {shownMessage != null && (
        <View style={[looks.quote, isOnPrimary && looks.quoteOnPrimary, style]}>
          <Pressable
            accessibilityRole={pickQuoteRole(onPress)}
            disabled={onPress == null}
            onPress={onPress}
            style={looks.quoted}
          >
            <View
              style={[looks.quoteLine, isOnPrimary && looks.lineOnPrimary]}
            />

            <View style={looks.quoteWords}>
              <Text
                numberOfLines={1}
                style={[looks.quoteName, isOnPrimary && looks.wordsOnPrimary]}
              >
                {shownMessage.name}
              </Text>
              <Text
                numberOfLines={1}
                style={[looks.quoteText, isOnPrimary && looks.textOnPrimary]}
              >
                {shownMessage.text}
              </Text>
            </View>

            {picture}
          </Pressable>

          {onClose != null && (
            <Pressable
              accessibilityLabel={words.stopReplying}
              accessibilityRole="button"
              onPress={onClose}
              style={looks.close}
            >
              <CloseMark color={design.mutedForeground} />
            </Pressable>
          )}
        </View>
      )}
    </Fold>
  )
}

const MARK_SIZE = 32
const MARK_ICON = 18
const BUTTON_SIZE = 36

function pickQuoteRole(onPress: (() => void) | undefined) {
  if (onPress == null) {
    return 'none'
  }

  return 'button'
}

function keepTouch() {
  return false
}

function settle(
  value: Animated.Value,
  place: number,
  isMotionReduced: boolean,
) {
  if (isMotionReduced) {
    value.setValue(place)
    return
  }

  const spring = Animated.spring(value, {
    toValue: place,
    stiffness: 420,
    damping: 30,
    mass: 0.9,
    // Moved outside JavaScript, the message jumps back to where the finger left
    // it as soon as the chat is drawn again.
    useNativeDriver: false,
  })

  spring.start()
}

// The arrow comes out from under the message and grows while it is pulled.
function describeMark(pull: Animated.Value, direction: number) {
  const opacity = pull.interpolate({
    inputRange: [0, REPLY_DISTANCE * 0.3, REPLY_DISTANCE],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  })
  const scale = pull.interpolate({
    inputRange: [0, REPLY_DISTANCE],
    outputRange: [0.4, 1],
    extrapolate: 'clamp',
  })
  const translateX = pull.interpolate({
    inputRange: [0, REPLY_DISTANCE],
    outputRange: [0, 10 * direction],
  })

  return { opacity, transform: [{ translateX }, { scale }] }
}

function describeTick(tick: Animated.Value) {
  const scale = tick.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1.08],
  })

  return { opacity: tick, transform: [{ scale }] }
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
      justifyContent: 'center',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    markPlace: {
      position: 'absolute',
      start: 0,
      width: MARK_SIZE,
      height: MARK_SIZE,
    },
    mark: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: MARK_SIZE / 2,
      backgroundColor: design.secondary,
    },
    readyMark: {
      backgroundColor: design.primary,
    },
    // Seen by a mouse over the message, or by somebody who walks to it with a
    // keyboard. A finger pulls instead.
    button: {
      position: 'absolute',
      width: BUTTON_SIZE,
      height: BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIZE / 2,
      backgroundColor: design.background,
      opacity: 0,
      pointerEvents: 'none',
    },
    buttonAtStart: {
      start: 0,
    },
    buttonAtEnd: {
      end: 0,
    },
    buttonShown: {
      opacity: 1,
      pointerEvents: 'auto',
    },
    quote: {
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    quoteOnPrimary: {
      backgroundColor: design.transparent,
    },
    quoted: {
      flex: 1,
      minWidth: 0,
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    quoteLine: {
      alignSelf: 'stretch',
      width: 3,
      borderRadius: 2,
      backgroundColor: design.primaryInk,
    },
    lineOnPrimary: {
      backgroundColor: design.primaryForeground,
    },
    // Each line hugs its words, so an English name in a Hebrew chat still
    // stands at the side of the quote.
    quoteWords: {
      flex: 1,
      minWidth: 0,
      alignItems: 'flex-start',
    },
    quoteName: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    quoteText: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    wordsOnPrimary: {
      color: design.primaryForeground,
    },
    textOnPrimary: {
      color: design.primaryForeground,
      opacity: 0.75,
    },
    close: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
