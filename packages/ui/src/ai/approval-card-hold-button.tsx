import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  type ApprovalLabels,
  type ApprovalRisk,
  hasSlidAway,
  pickHoldMilliseconds,
} from './approval-card-rules'

interface HoldButtonProps {
  // Everything the card asks, in one text that changes when the words do.
  question: string
  labels: ApprovalLabels
  risk: ApprovalRisk
  progress: Animated.Value
  onApprove: () => void
}

export function HoldButton({
  question,
  labels,
  risk,
  progress,
  onApprove,
}: HoldButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isRightToLeft = useIsRightToLeft()
  const timeScale = useTimeScale()

  const [width, setWidth] = useState(0)
  const [pressedQuestion, setPressedQuestion] = useState<string | null>(null)
  const [heldQuestion, setHeldQuestion] = useState<string | null>(null)
  const fingerStart = useRef({ pageX: 0, pageY: 0 })
  const hasFingerPressed = useRef(false)

  const holdMilliseconds = pickHoldMilliseconds(risk)
  const isAskingAgain = pressedQuestion == question

  // A hold belongs to the question it began with, so another one ends it.
  const isHolding = heldQuestion == question

  if (heldQuestion != null && isHolding == false) {
    setHeldQuestion(null)
  }

  const colors = pickHoldColors(risk, design)
  const label = pickLabel()

  let hiddenShift = -width

  if (isRightToLeft) {
    hiddenShift = width
  }

  const plateShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [hiddenShift, 0],
  })

  // The words on the plate stand still while the plate moves under them.
  const wordShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-hiddenShift, 0],
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: a hold counts only for the question it began with, so another question ends it
  useEffect(
    function followQuestion() {
      return function endHold() {
        emptyHold(progress, timeScale)
      }
    },
    [question, progress, timeScale],
  )

  // The app may have changed what happens while the button was held.
  const approveHold = useEffectEvent(function approveHold() {
    approve()
  })

  // The clock decides, not the movement: where movement is off, one tap would
  // be enough.
  useEffect(
    function approveAfterHolding() {
      if (isHolding == false) {
        return
      }

      const holdTimer = setTimeout(approveHold, holdMilliseconds)

      return function stopHold() {
        clearTimeout(holdTimer)
      }
    },
    [isHolding, holdMilliseconds],
  )

  function pickLabel() {
    if (isAskingAgain) {
      return labels.pressAgain
    }

    return labels.hold
  }

  function letGo() {
    setHeldQuestion(null)
    emptyHold(progress, timeScale)
  }

  function approve() {
    // One question takes one answer, also when the app refuses it.
    setPressedQuestion(null)
    letGo()
    vibrate('success')
    onApprove()
  }

  function startHolding() {
    // Not hurried by reduced motion: the filling shows how long is left.
    const filling = Animated.timing(progress, {
      toValue: 1,
      duration: holdMilliseconds,
      easing: Easing.linear,
      useNativeDriver: canUseNativeDriver(),
    })

    filling.start()
    setHeldQuestion(question)
  }

  function handleTouchStart(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    fingerStart.current = { pageX, pageY }
    startHolding()
  }

  function handleTouchMove(event: GestureResponderEvent) {
    if (isHolding && hasSlidAway(fingerStart.current, event.nativeEvent)) {
      letGo()
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      startHolding()
    }
  }

  function handleBlur() {
    setPressedQuestion(null)
    letGo()
  }

  // A screen reader cannot hold, so it presses twice.
  function pressWithoutHolding() {
    if (isAskingAgain) {
      approve()
      return
    }

    setPressedQuestion(question)
  }

  function rememberFinger() {
    hasFingerPressed.current = true
  }

  // A click that no mouse or finger started comes from a screen reader.
  function handleWebClick(event: GestureResponderEvent) {
    const isAfterPress = hasFingerPressed.current

    hasFingerPressed.current = false

    if (isAfterPress && isScreenReaderClick(event.nativeEvent) == false) {
      return
    }

    pressWithoutHolding()
  }

  const webClicks = { onClick: handleWebClick, onPointerDown: rememberFinger }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      accessibilityActions={[{ name: 'activate', label }]}
      accessibilityHint={labels.hint}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessible={true}
      onAccessibilityAction={pressWithoutHolding}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onKeyUp={letGo}
      onLayout={rememberWidth}
      onResponderGrant={handleTouchStart}
      onResponderMove={handleTouchMove}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={giveTouchToScrolling}
      onStartShouldSetResponder={takeTouch}
      style={[looks.button, { borderColor: colors.plate }]}
      tabIndex={0}
      {...(Platform.OS == 'web' && webClicks)}
    >
      <Text numberOfLines={1} style={looks.label}>
        {label}
      </Text>

      {width > 0 && (
        <Animated.View
          aria-hidden={true}
          pointerEvents="none"
          style={[
            looks.plate,
            {
              backgroundColor: colors.plate,
              transform: [{ translateX: plateShift }],
            },
          ]}
        >
          <Animated.View
            style={[looks.words, { transform: [{ translateX: wordShift }] }]}
          >
            <Text
              numberOfLines={1}
              style={[looks.label, { color: colors.ink }]}
            >
              {label}
            </Text>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  )
}

const EMPTY_MILLISECONDS = 320

function emptyHold(progress: Animated.Value, timeScale: number) {
  const emptying = Animated.timing(progress, {
    toValue: 0,
    duration: EMPTY_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
  })

  emptying.start()
}

export function pickHoldColors(risk: ApprovalRisk, design: Design) {
  if (risk == 'high') {
    return { plate: design.destructive, ink: design.destructiveForeground }
  }

  return { plate: design.primary, ink: design.primaryForeground }
}

function takeTouch() {
  return true
}

// In a browser a long press asks for the touch too, and that is not scrolling.
function giveTouchToScrolling() {
  return Platform.OS != 'web'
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
    button: {
      flexGrow: 6,
      maxWidth: '100%',
      height: design.controlHeightLarge,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      borderWidth: 1.5,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      cursor: 'pointer',
      userSelect: 'none',
    },
    plate: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    words: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    label: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
