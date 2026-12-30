import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { KEEP_FINGER } from '../device/keep-finger'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { EndlessMove } from '../motion/endless-move'
import type { MoveStop } from '../motion/endless-move-stops'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    confirmSlider: ConfirmSliderWords
  }
}

interface ConfirmSliderWords {
  pressAgain: string
  holdEnter: string
  doubleTap: string
}

const englishWords = {
  pressAgain: 'Press again to confirm',
  // Only heard, with a screen reader.
  holdEnter: 'Press and hold Enter to confirm',
  doubleTap: 'Double tap to confirm',
}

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
  words?: SomeWords<ConfirmSliderWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PressQuestion {
  label: string
  canBeAsked: boolean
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
  timeScale: number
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
  hint,
  words: passedWords,
  style,
  entrance,
}: ConfirmSliderProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useWords('confirmSlider', englishWords, passedWords)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()

  const [isConfirmed, setIsConfirmed] = useOwnValue(confirmed, false)
  const [plateWidth, setPlateWidth] = useState(0)
  const press = useRef({ pageX: 0, pageY: 0, hasMoved: false, answers: false })
  const dragStart = useRef({ pageX: 0, progress: 0 })
  const hasFingerPressed = useRef(false)
  const [heldLabel, setHeldLabel] = useState<string | null>(null)

  const isAtEnd = busy || isConfirmed
  const isLocked = disabled || isAtEnd
  const isSlide = gesture == 'slide'

  // A hold belongs to the words it began with, so a new price ends it.
  const isHolding = isLocked == false && heldLabel == label

  if (heldLabel != null && isHolding == false) {
    setHeldLabel(null)
  }

  const question = usePressQuestion({
    label,
    canBeAsked: isSlide && isLocked == false,
  })

  const progress = useAnimatedValue(readRestingProgress(isAtEnd))

  const colors = pickColors(variant, design)
  const restingWidth = pickRestingWidth(gesture, design)
  const travel = plateWidth - restingWidth
  const isMeasured = plateWidth > 0
  const shownLabel = pickLabel()
  const wordsLooks = [
    styles.words,
    isSlide && styles.wordsAfterPlate,
    isAtEnd && styles.wordsBeforeMark,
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
      if (isHolding) {
        return
      }

      movePlateToRest({ progress, isAtEnd, timeScale })
    },
    [isHolding, isAtEnd, progress, timeScale],
  )

  // The app may have changed what happens while the button was held.
  const confirmHold = useEffectEvent(function confirmHold() {
    confirm()
  })

  // The clock decides, not the movement: where movement is off, one tap would
  // be enough.
  useEffect(
    function confirmAfterHolding() {
      if (isHolding == false) {
        return
      }

      const holdTimer = setTimeout(confirmHold, HOLD_MILLISECONDS)

      return function stopHold() {
        clearTimeout(holdTimer)
      }
    },
    [isHolding],
  )

  function pickLabel() {
    if (busy) {
      return busyLabel
    }

    if (isConfirmed) {
      return confirmedLabel
    }

    if (question.isAsked) {
      return words.pressAgain
    }

    return label
  }

  function letGo() {
    setHeldLabel(null)
    movePlateToRest({ progress, isAtEnd, timeScale })
  }

  function confirm() {
    if (isLocked) {
      return
    }

    // One question takes one answer, also when the app refuses it.
    question.takeBack()
    vibrate('success')
    setIsConfirmed(true)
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
      useNativeDriver: canUseNativeDriver(),
    })

    filling.start()
    setHeldLabel(label)
  }

  function startPress(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const answers = question.canBeAnswered()

    press.current = { pageX, pageY, hasMoved: false, answers }
  }

  // Once it has moved it is a slide, also when the finger comes back.
  function watchPress(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const movedAcross = pageX - press.current.pageX
    const movedDown = pageY - press.current.pageY

    if (Math.hypot(movedAcross, movedDown) >= SMALLEST_MOVE) {
      press.current.hasMoved = true
    }
  }

  function finishPress(event: GestureResponderEvent) {
    watchPress(event)

    if (press.current.hasMoved) {
      return
    }

    if (question.isAsked == false) {
      vibrate('tick')
      question.ask()
      return
    }

    if (press.current.answers) {
      confirm()
    }
  }

  function leave() {
    question.takeBack()
    letGo()
  }

  function startSliding(event: GestureResponderEvent) {
    const { pageX } = event.nativeEvent

    startPress(event)
    dragStart.current = { pageX, progress: 0 }

    progress.stopAnimation(function rememberProgress(stoppedProgress) {
      dragStart.current = { pageX, progress: stoppedProgress }
    })

    return KEEP_FINGER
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

    watchPress(event)
    progress.setValue(nextProgress)
  }

  function finishSliding(event: GestureResponderEvent) {
    const lastProgress = readProgress(event)

    if (isFarEnough(lastProgress)) {
      confirm()
      return
    }

    letGo()
    finishPress(event)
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

  // For a hand that cannot drag, two presses confirm as well. Holding does not: a
  // thumb that rests on a payment must not pay it.
  const pressTouches = {
    onStartShouldSetResponder: canTakeTouch,
    onResponderGrant: startPress,
    onResponderMove: watchPress,
    onResponderRelease: finishPress,
    onResponderTerminationRequest: giveTouchToScrolling,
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
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        accessibilityActions={[{ name: 'activate', label }]}
        accessibilityHint={hint ?? pickHint(words)}
        accessibilityLabel={shownLabel}
        accessibilityRole="button"
        aria-busy={busy}
        // With aria-disabled, it would lose the focus once it is confirmed, in
        // the browser of an Expo 58 app. Its name then says what happened.
        accessibilityState={{ disabled: isLocked }}
        accessible={true}
        onAccessibilityAction={confirm}
        onBlur={leave}
        onKeyDown={handleKeyDown}
        onKeyUp={letGo}
        style={[
          styles.track,
          isSlide && styles.slideTrack,
          isSlide == false && styles.holdTrack,
          isSlide == false && { borderColor: colors.edge },
          disabled && styles.disabled,
        ]}
        tabIndex={0}
        {...(Platform.OS == 'web' && webClicks)}
        {...(isSlide && pressTouches)}
        {...(isSlide == false && holdTouches)}
      >
        <View style={wordsLooks}>
          <Text
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            style={styles.label}
          >
            {shownLabel}
          </Text>
        </View>

        <View
          onLayout={rememberPlateWidth}
          style={[styles.window, isSlide && styles.slideWindow]}
        >
          <Animated.View
            style={[
              styles.plate,
              isSlide && styles.slidePlate,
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
                  style={[styles.label, { color: colors.ink }]}
                >
                  {shownLabel}
                </Text>
              </Animated.View>
            )}

            {(isSlide || isAtEnd) && (
              <View style={[styles.mark, { backgroundColor: colors.plate }]}>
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

// Asks for a second press. The question belongs to the words it was asked about,
// so a new price takes it back.
function usePressQuestion({ label, canBeAsked }: PressQuestion) {
  const [askedLabel, setAskedLabel] = useState<string | null>(null)
  const isDoublePressOver = useRef(false)
  const isAsked = canBeAsked && askedLabel == label

  if (askedLabel != null && isAsked == false) {
    setAskedLabel(null)
  }

  useEffect(
    function waitForTheAnswer() {
      isDoublePressOver.current = false

      if (isAsked == false) {
        return
      }

      const answerTimer = setTimeout(function takeAnswers() {
        isDoublePressOver.current = true
      }, DOUBLE_PRESS_MILLISECONDS)

      const questionTimer = setTimeout(function takeBackQuestion() {
        setAskedLabel(null)
      }, QUESTION_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
        clearTimeout(questionTimer)
      }
    },
    [isAsked],
  )

  return {
    isAsked,
    ask() {
      setAskedLabel(label)
    },
    takeBack() {
      isDoublePressOver.current = false
      setAskedLabel(null)
    },
    canBeAnswered() {
      return isDoublePressOver.current
    },
  }
}

function PlateMark({
  isBusy,
  isConfirmed,
  isRightToLeft,
  ink,
}: PlateMarkProps) {
  const styles = useStyles(createStyles)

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
    <View style={isRightToLeft && styles.mirrored}>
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

  return (
    <EndlessMove stops={pickTurn(isMotionReduced)}>
      <Svg fill="none" height={MARK_SIDE} viewBox="0 0 24 24" width={MARK_SIDE}>
        <Path
          d="M12 4a8 8 0 1 1-8 8"
          stroke={ink}
          strokeLinecap="round"
          strokeWidth={2}
        />
      </Svg>
    </EndlessMove>
  )
}

function pickTurn(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return standing
  }

  return turn
}

const HOLD_MILLISECONDS = 1200

// Systems count two clicks within 500 as one double click.
const DOUBLE_PRESS_MILLISECONDS = 600
const QUESTION_MILLISECONDS = 5000

// A finger never holds quite still while it presses.
const SMALLEST_MOVE = 8

const RETURN_MILLISECONDS = 220
const TURN_MILLISECONDS = 800

const standing: MoveStop[] = [{ rotateDegrees: 0 }]

const turn: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: TURN_MILLISECONDS },
]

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

function movePlateToRest({ progress, isAtEnd, timeScale }: PlateRest) {
  const move = Animated.timing(progress, {
    toValue: readRestingProgress(isAtEnd),
    duration: RETURN_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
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

function pickRestingWidth(gesture: ConfirmSliderGesture, design: Design) {
  switch (gesture) {
    case 'slide':
      return readPlateHeight(design) + 8

    case 'hold':
      return 0
  }
}

function readPlateHeight(design: Design): number {
  return design.controlHeightLarge + 8
}

function pickColors(variant: ConfirmSliderVariant, design: Design) {
  switch (variant) {
    case 'primary':
      return {
        plate: design.primary,
        ink: design.primaryForeground,
        edge: design.primaryInk,
      }

    case 'destructive':
      return {
        plate: design.destructive,
        ink: design.destructiveForeground,
        edge: design.destructive,
      }
  }
}

function pickHint(words: ConfirmSliderWords): string {
  if (Platform.OS == 'web') {
    return words.holdEnter
  }

  return words.doubleTap
}

function keepTouch() {
  return false
}

// In a browser a long press asks for the touch too, and that is not scrolling.
function giveTouchToScrolling() {
  return Platform.OS != 'web'
}

function createStyles(design: Design) {
  const plateHeight = readPlateHeight(design)
  const plateRadius = Math.max(design.radiusExtraLarge - TRACK_INSET, 0)
  const markPlace = plateHeight + 8

  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    track: {
      height: plateHeight + TRACK_INSET * 2,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    slideTrack: {
      backgroundColor: design.secondary,
    },
    holdTrack: {
      borderWidth: 1.5,
      backgroundColor: design.background,
    },
    disabled: {
      opacity: design.disabledOpacity,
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
      color: design.foreground,
      fontSize: design.bodySize,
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

  return styles
}

prepareStyles(createStyles)
