import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDirection } from './direction'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type ConfirmSliderGesture = 'slide' | 'hold'
export type ConfirmSliderVariant = 'primary' | 'destructive'

interface ConfirmSliderProps {
  label: string
  confirmedLabel: string
  busyLabel?: string
  onConfirm: () => void
  confirmed?: boolean
  busy?: boolean
  gesture?: ConfirmSliderGesture
  variant?: ConfirmSliderVariant
  disabled?: boolean
  hint?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SlideMove {
  startProgress: number
  movedRight: number
  travel: number
  isRightToLeft: boolean
}

interface PlateRest {
  progress: Animated.Value
  isAtEnd: boolean
  isMotionReduced: boolean
}

interface PlateMarkProps {
  isBusy: boolean
  isConfirmed: boolean
  isRightToLeft: boolean
  ink: string
}

interface MarkProps {
  ink: string
}

export function ConfirmSlider({
  label,
  confirmedLabel,
  busyLabel = label,
  onConfirm,
  confirmed,
  busy = false,
  gesture = 'slide',
  variant = 'primary',
  disabled = false,
  hint = readDefaultHint(),
  style,
  entrance = 'rise',
}: ConfirmSliderProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()

  const [storedConfirmed, setStoredConfirmed] = useState(false)
  const [plateWidth, setPlateWidth] = useState(0)
  const dragStart = useRef({ pageX: 0, progress: 0 })
  const hasFingerPressed = useRef(false)
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const isConfirmed = confirmed ?? storedConfirmed
  const isAtEnd = busy || isConfirmed
  const isLocked = disabled || isAtEnd
  const isSlide = gesture == 'slide'

  const [progress] = useState(function createProgress() {
    return new Animated.Value(readRestingProgress(isAtEnd))
  })

  const colors = pickColors(variant, theme)
  const restingWidth = pickRestingWidth(gesture, theme)
  const travel = plateWidth - restingWidth
  const isMeasured = plateWidth > 0
  const shownLabel = pickLabel()
  const wordsLooks = [
    looks.words,
    isSlide && looks.wordsAfterPlate,
    isAtEnd && looks.wordsBeforeMark,
  ]

  const plateShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [pickHiddenShift(travel, isRightToLeft), 0],
  })

  // The words on the plate stand still while the plate moves over the track.
  const wordShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-pickHiddenShift(travel, isRightToLeft), 0],
  })

  useEffect(
    function followState() {
      if (isLocked) {
        clearTimeout(holdTimer.current)
      }

      movePlateToRest({ progress, isAtEnd, isMotionReduced })
    },
    [isLocked, isAtEnd, isMotionReduced, progress],
  )

  useEffect(function stopHoldWhenGone() {
    return function stopHold() {
      clearTimeout(holdTimer.current)
    }
  }, [])

  function pickLabel() {
    if (busy) {
      return busyLabel
    }

    if (isConfirmed) {
      return confirmedLabel
    }

    return label
  }

  function letGo() {
    clearTimeout(holdTimer.current)
    movePlateToRest({ progress, isAtEnd, isMotionReduced })
  }

  function confirm() {
    if (isLocked) {
      return
    }

    setStoredConfirmed(true)
    letGo()
    onConfirm()
  }

  function startFilling() {
    if (isLocked) {
      return
    }

    const filling = Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_MILLISECONDS,
      easing: Easing.linear,
      useNativeDriver: Platform.OS != 'web',
    })

    filling.start()

    // The clock decides, not the movement: where movement is off, one tap would
    // be enough.
    clearTimeout(holdTimer.current)
    holdTimer.current = setTimeout(confirm, HOLD_MILLISECONDS)
  }

  function startSliding(event: GestureResponderEvent) {
    const { pageX } = event.nativeEvent

    dragStart.current = { pageX, progress: 0 }

    progress.stopAnimation(function rememberProgress(stoppedProgress) {
      dragStart.current = { pageX, progress: stoppedProgress }
    })
  }

  function readProgress(event: GestureResponderEvent) {
    return readSlideProgress({
      startProgress: dragStart.current.progress,
      movedRight: event.nativeEvent.pageX - dragStart.current.pageX,
      travel,
      isRightToLeft,
    })
  }

  function slide(event: GestureResponderEvent) {
    const nextProgress = readProgress(event)

    progress.setValue(nextProgress)
  }

  function finishSliding(event: GestureResponderEvent) {
    const lastProgress = readProgress(event)

    if (isFarEnough(lastProgress)) {
      confirm()
      return
    }

    letGo()
  }

  function canTakeTouch() {
    return isLocked == false
  }

  const slideTouches = {
    onStartShouldSetResponder: canTakeTouch,
    onResponderGrant: startSliding,
    onResponderMove: slide,
    onResponderRelease: finishSliding,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }

  const holdTouches = {
    onStartShouldSetResponder: canTakeTouch,
    onResponderGrant: startFilling,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: giveTouchToScrolling,
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      startFilling()
    }
  }

  function rememberFinger() {
    hasFingerPressed.current = true
  }

  // A click that no mouse or finger started comes from a screen reader. A press
  // that let go beside the slider leaves its mark, so the click itself tells too.
  function handleWebClick(event: GestureResponderEvent) {
    const isAfterPress = hasFingerPressed.current

    hasFingerPressed.current = false

    if (isAfterPress && isScreenReaderClick(event.nativeEvent) == false) {
      return
    }

    confirm()
  }

  const webClicks = { onClick: handleWebClick, onPointerDown: rememberFinger }

  function rememberPlateWidth(event: LayoutChangeEvent) {
    setPlateWidth(event.nativeEvent.layout.width)
  }

  function pickPlateWidth() {
    if (isMeasured || isAtEnd) {
      return '100%'
    }

    return restingWidth
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        accessibilityActions={[{ name: 'activate', label }]}
        accessibilityHint={hint}
        accessibilityLabel={shownLabel}
        accessibilityRole="button"
        accessibilityState={{ busy, disabled: isLocked }}
        accessible={true}
        onAccessibilityAction={confirm}
        onBlur={letGo}
        onKeyDown={handleKeyDown}
        onKeyUp={letGo}
        style={[
          looks.track,
          isSlide && looks.slideTrack,
          isSlide == false && looks.holdTrack,
          isSlide == false && { borderColor: colors.edge },
          disabled && looks.disabled,
        ]}
        tabIndex={0}
        {...(Platform.OS == 'web' && webClicks)}
        {...(isSlide == false && holdTouches)}
      >
        <View style={wordsLooks}>
          <Text
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            style={looks.label}
          >
            {shownLabel}
          </Text>
        </View>

        <View
          onLayout={rememberPlateWidth}
          style={[looks.window, isSlide && looks.slideWindow]}
        >
          <Animated.View
            style={[
              looks.plate,
              isSlide && looks.slidePlate,
              {
                width: pickPlateWidth(),
                backgroundColor: colors.plate,
                transform: [{ translateX: plateShift }],
              },
            ]}
            {...(isSlide && slideTouches)}
          >
            {isMeasured && (
              <Animated.View
                aria-hidden={true}
                style={[wordsLooks, { transform: [{ translateX: wordShift }] }]}
              >
                <Text
                  numberOfLines={1}
                  style={[looks.label, { color: colors.ink }]}
                >
                  {shownLabel}
                </Text>
              </Animated.View>
            )}

            {(isSlide || isAtEnd) && (
              <View style={[looks.mark, { backgroundColor: colors.plate }]}>
                <PlateMark
                  ink={colors.ink}
                  isBusy={busy}
                  isConfirmed={isConfirmed}
                  isRightToLeft={isRightToLeft}
                />
              </View>
            )}
          </Animated.View>
        </View>
      </View>
    </Entrance>
  )
}

function PlateMark({
  isBusy,
  isConfirmed,
  isRightToLeft,
  ink,
}: PlateMarkProps) {
  const looks = useLooks(describeLooks)

  if (isBusy) {
    return <BusyMark ink={ink} />
  }

  if (isConfirmed) {
    return (
      <Svg fill="none" height={MARK_SIDE} viewBox="0 0 24 24" width={MARK_SIDE}>
        <Path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    )
  }

  return (
    <View style={isRightToLeft && looks.mirrored}>
      <Svg fill="none" height={MARK_SIDE} viewBox="0 0 24 24" width={MARK_SIDE}>
        <Path
          d="M5 12h14M13 6l6 6-6 6"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    </View>
  )
}

function BusyMark({ ink }: MarkProps) {
  const isMotionReduced = useReducedMotion()
  const [turn] = useState(function createTurn() {
    return new Animated.Value(0)
  })

  useEffect(
    function keepTurning() {
      if (isMotionReduced) {
        return
      }

      const turning = Animated.loop(
        Animated.timing(turn, {
          toValue: 1,
          duration: TURN_MILLISECONDS,
          easing: Easing.linear,
          useNativeDriver: Platform.OS != 'web',
        }),
      )

      turning.start()

      return function stopTurning() {
        turning.stop()
      }
    },
    [isMotionReduced, turn],
  )

  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Svg fill="none" height={MARK_SIDE} viewBox="0 0 24 24" width={MARK_SIDE}>
        <Path
          d="M12 4a8 8 0 1 1-8 8"
          stroke={ink}
          strokeLinecap="round"
          strokeWidth={2}
        />
      </Svg>
    </Animated.View>
  )
}

const HOLD_MILLISECONDS = 1200
const RETURN_MILLISECONDS = 220
const TURN_MILLISECONDS = 800
const FAR_ENOUGH = 0.9
const MARK_SIDE = 20
const TRACK_INSET = 4
const WORDS_MARGIN = 12

export function readSlideProgress({
  startProgress,
  movedRight,
  travel,
  isRightToLeft,
}: SlideMove): number {
  if (travel <= 0) {
    return startProgress
  }

  let movedForward = movedRight

  if (isRightToLeft) {
    movedForward = -movedRight
  }

  const nextProgress = startProgress + movedForward / travel

  return Math.min(Math.max(nextProgress, 0), 1)
}

// A browser counts the presses of a mouse or a finger in `detail` and names them
// in `pointerType`. An older browser names nothing, and then it is not sure.
export function isScreenReaderClick(click: object): boolean {
  if ('pointerType' in click == false || 'detail' in click == false) {
    return false
  }

  return click.pointerType == '' && click.detail == 0
}

export function isFarEnough(progress: number): boolean {
  return progress >= FAR_ENOUGH
}

function movePlateToRest({ progress, isAtEnd, isMotionReduced }: PlateRest) {
  const move = Animated.timing(progress, {
    toValue: readRestingProgress(isAtEnd),
    duration: pickMotionMilliseconds(isMotionReduced, RETURN_MILLISECONDS),
    easing: Easing.out(Easing.cubic),
    useNativeDriver: Platform.OS != 'web',
  })

  move.start()
}

function readRestingProgress(isAtEnd: boolean): number {
  if (isAtEnd) {
    return 1
  }

  return 0
}

function pickHiddenShift(travel: number, isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return travel
  }

  return -travel
}

function pickRestingWidth(gesture: ConfirmSliderGesture, theme: Theme) {
  switch (gesture) {
    case 'slide':
      return readPlateHeight(theme) + 8

    case 'hold':
      return 0
  }
}

function readPlateHeight(theme: Theme): number {
  return theme.controlHeightLarge + 8
}

function pickColors(variant: ConfirmSliderVariant, theme: Theme) {
  switch (variant) {
    case 'primary':
      return {
        plate: theme.primary,
        ink: theme.primaryForeground,
        edge: theme.primaryInk,
      }

    case 'destructive':
      return {
        plate: theme.destructive,
        ink: theme.destructiveForeground,
        edge: theme.destructive,
      }
  }
}

function readDefaultHint(): string {
  if (Platform.OS == 'web') {
    return 'Press and hold Enter to confirm'
  }

  return 'Double tap to confirm'
}

function keepTouch() {
  return false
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

function describeLooks(theme: Theme) {
  const plateHeight = readPlateHeight(theme)
  const plateRadius = Math.max(theme.radiusExtraLarge - TRACK_INSET, 0)
  const markPlace = plateHeight + 8

  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    track: {
      height: plateHeight + TRACK_INSET * 2,
      overflow: 'hidden',
      borderRadius: theme.radiusExtraLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    slideTrack: {
      backgroundColor: theme.secondary,
    },
    holdTrack: {
      borderWidth: 1.5,
      backgroundColor: theme.background,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    words: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      paddingStart: WORDS_MARGIN,
      paddingEnd: WORDS_MARGIN,
    },
    wordsAfterPlate: {
      paddingStart: markPlace,
    },
    wordsBeforeMark: {
      paddingStart: WORDS_MARGIN,
      paddingEnd: markPlace,
    },
    label: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    window: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    slideWindow: {
      top: TRACK_INSET,
      bottom: TRACK_INSET,
      start: TRACK_INSET,
      end: TRACK_INSET,
      borderRadius: plateRadius,
      borderCurve: 'continuous',
    },
    plate: {
      height: '100%',
      overflow: 'hidden',
    },
    slidePlate: {
      borderRadius: plateRadius,
      borderCurve: 'continuous',
      cursor: 'pointer',
    },
    mark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: markPlace,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
  })

  return looks
}

prepareLooks(describeLooks)
