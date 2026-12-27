import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { useDirection } from './direction'
import { MoodSliderFace } from './mood-slider-face'
import { canUseNativeDriver } from './native-driver'
import { AnimatedText } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

interface MoodSliderWords {
  awful: string
  bad: string
  okay: string
  good: string
  great: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    moodSlider: MoodSliderWords
  }
}

const englishWords = {
  awful: 'Awful',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  great: 'Great',
}

export type MoodSliderSize = 'sm' | 'md' | 'lg'
export type MoodSliderVariant = 'mood' | 'primary'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface MoodSliderProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (mood: number) => void
  words?: readonly string[]
  step?: number
  variant?: MoodSliderVariant
  size?: MoodSliderSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface MoodDrag {
  startX: number
  startY: number
  startMood: number
  isTap: boolean
  isFollowing: boolean
}

interface MoodWordProps {
  word: string
  // Before the shown word is -1, the shown word is 0, after it is 1.
  place: number
  size: MoodSliderSize
  isRightToLeft: boolean
}

interface TrayLightProps {
  mood: number
  variant: MoodSliderVariant
}

export function MoodSlider({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  words: ownWords,
  step = 1,
  variant = 'mood',
  size = 'md',
  disabled = false,
  style,
}: MoodSliderProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isRightToLeft = useIsRightToLeft()
  const usual = useWords('moodSlider', englishWords)
  const words = ownWords ?? [
    usual.awful,
    usual.bad,
    usual.okay,
    usual.good,
    usual.great,
  ]

  const [heldMood, setHeldMood] = useState(defaultValue)
  const [isDragging, setIsDragging] = useState(false)
  const width = useRef(0)
  const drag = useRef<MoodDrag | null>(null)

  const chosenMood = settleMood(value ?? heldMood, step)
  const motion = useFaceMotion(chosenMood, isDragging)

  const ballSide = BALL_SIDES[size]
  const ballLook = {
    width: ballSide,
    height: ballSide,
    marginStart: -ballSide / 2,
    borderRadius: ballSide / 2,
  }
  const trayPlace = { top: ballSide / 4, bottom: ballSide / 4 }
  const trayCorners = { borderRadius: ballSide / 4 }
  const runwayLook = { start: ballSide / 2, end: ballSide / 2 }

  const shownWordIndex = readWordIndex(motion.shownMood, words.length)
  const chosenWord = words[readWordIndex(chosenMood, words.length)]

  function changeMood(nextMood: number) {
    const settledMood = settleMood(nextMood, step)

    if (disabled || settledMood == chosenMood) {
      return
    }

    vibrate('tick')
    setHeldMood(settledMood)
    onValueChange?.(settledMood)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    width.current = event.nativeEvent.layout.width
  }

  function canDrag() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      startX: event.nativeEvent.pageX,
      startY: event.nativeEvent.pageY,
      startMood: motion.shownMood,
      isTap: true,
      isFollowing: false,
    }
  }

  function followDrag(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedRight = event.nativeEvent.pageX - drag.current.startX
    const movedDown = event.nativeEvent.pageY - drag.current.startY

    // A finger that moves up or down scrolls the page, and that is no answer.
    if (Math.abs(movedDown) >= SHORTEST_DRAG) {
      drag.current.isTap = false
    }

    if (Math.abs(movedRight) >= SHORTEST_DRAG) {
      drag.current.isTap = false
      drag.current.isFollowing = true
    }

    if (drag.current.isFollowing == false) {
      return
    }

    const draggedMood = moveMood({
      startMood: drag.current.startMood,
      movedRight,
      travel: width.current - ballSide,
      isRightToLeft,
    })

    setIsDragging(true)
    motion.follow(draggedMood)
    changeMood(draggedMood)
  }

  // A tap without a drag brings the face to the finger.
  function finishDrag(event: GestureResponderEvent) {
    if (drag.current?.isTap == true) {
      const tappedMood = moveMood({
        startMood: 50,
        movedRight: event.nativeEvent.locationX - width.current / 2,
        travel: width.current - ballSide,
        isRightToLeft,
      })

      changeMood(tappedMood)
    }

    stopDrag()
  }

  function stopDrag() {
    drag.current = null
    setIsDragging(false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextMood = readKeyedMood({
      key: event.nativeEvent.key,
      mood: chosenMood,
      step,
      isRightToLeft,
    })

    if (nextMood == null) {
      return
    }

    // The arrow keys would also scroll the page.
    event.preventDefault()
    changeMood(nextMood)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeMood(chosenMood + readStride(step))
        return

      case 'decrement':
        changeMood(chosenMood - readStride(step))
    }
  }

  return (
    <View style={[looks.root, disabled && looks.disabled, style]}>
      <View aria-hidden={true} style={looks.words}>
        {words.map(function showWord(word, wordIndex) {
          return (
            <MoodWord
              isRightToLeft={isRightToLeft}
              key={word}
              place={Math.sign(wordIndex - shownWordIndex)}
              size={size}
              word={word}
            />
          )
        })}
      </View>

      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: chosenMood,
          text: chosenWord,
        }}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={rememberWidth}
        onResponderGrant={startDrag}
        onResponderMove={followDrag}
        onResponderRelease={finishDrag}
        onResponderTerminate={stopDrag}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canDrag}
        style={[
          looks.slider,
          { height: ballSide, borderRadius: ballSide / 2 },
          disabled && looks.sliderDisabled,
        ]}
        tabIndex={pickTabIndex(disabled)}
      >
        <View style={[looks.tray, trayPlace, trayCorners]}>
          <TrayLight mood={motion.shownMood} variant={variant} />
          <View style={[looks.light, looks.trayDepth, trayCorners]} />
        </View>

        <View style={[looks.runway, runwayLook]}>
          {listRests(step).map(function showRest(restingMood) {
            return (
              <View
                key={restingMood}
                style={[looks.rest, { start: `${restingMood}%` }]}
              />
            )
          })}

          <View
            style={[looks.ball, ballLook, { start: `${motion.shownMood}%` }]}
          >
            <MoodSliderFace
              mood={motion.shownMood / 100}
              side={ballSide}
              turn={motion.turn}
            />
          </View>
        </View>
      </View>
    </View>
  )
}

// The words lie side by side like a ribbon, and the shown one is in the middle.
function MoodWord({ word, place, size, isRightToLeft }: MoodWordProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [movingPlace] = useState(function createPlace() {
    return new Animated.Value(place)
  })

  useEffect(
    function moveRibbon() {
      const moving = Animated.timing(movingPlace, {
        toValue: place,
        duration: WORD_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()
    },
    [movingPlace, place, timeScale],
  )

  const opacity = movingPlace.interpolate({
    inputRange: [-1, -0.8, 0, 0.8, 1],
    outputRange: [0, 0, 1, 0, 0],
  })

  const translateX = movingPlace.interpolate({
    inputRange: [-1, 1],
    outputRange: pickWordShift(isRightToLeft),
  })

  return (
    <AnimatedText
      numberOfLines={1}
      style={[
        looks.word,
        pickWordLook(size, looks),
        { opacity, transform: [{ translateX }] },
      ]}
    >
      {word}
    </AnimatedText>
  )
}

function TrayLight({ mood, variant }: TrayLightProps) {
  const looks = useLooks(describeLooks)

  switch (variant) {
    case 'primary':
      return (
        <View style={[looks.light, looks.primary, { opacity: mood / 350 }]} />
      )

    case 'mood':
      return (
        <>
          <View
            style={[
              looks.light,
              looks.rain,
              { opacity: Math.max(50 - mood, 0) / 110 },
            ]}
          />
          <View
            style={[
              looks.light,
              looks.sun,
              { opacity: Math.max(mood - 50, 0) / 100 },
            ]}
          />
        </>
      )
  }
}

// The face looks where it goes: a slower point follows the ball, and the ball
// turns by how far it is ahead of that point.
function useFaceMotion(chosenMood: number, isDragging: boolean) {
  const isMotionReduced = useReducedMotion()
  const [shownMood, setShownMood] = useState(chosenMood)
  const [slowMood, setSlowMood] = useState(chosenMood)
  const [ball] = useState(function createBall() {
    return new Animated.Value(chosenMood)
  })
  const [slowPoint] = useState(function createSlowPoint() {
    return new Animated.Value(chosenMood)
  })

  useEffect(
    function drawEveryMove() {
      const ballListener = ball.addListener(function showBall(moved) {
        setShownMood(keepInRange(moved.value))
      })

      const slowListener = slowPoint.addListener(function showTurn(moved) {
        setSlowMood(moved.value)
      })

      return function stopDrawing() {
        ball.removeListener(ballListener)
        slowPoint.removeListener(slowListener)
      }
    },
    [ball, slowPoint],
  )

  useEffect(
    function chaseBall() {
      const chase = Animated.spring(slowPoint, {
        toValue: ball,
        stiffness: 120,
        damping: 15,
        mass: 1,
        useNativeDriver: false,
      })

      chase.start()

      return function stopChasing() {
        chase.stop()
      }
    },
    [ball, slowPoint],
  )

  // The face is drawn in JavaScript, so the native driver cannot move it.
  useEffect(
    function settleBall() {
      if (isDragging) {
        return
      }

      if (isMotionReduced) {
        ball.setValue(chosenMood)
        return
      }

      const settling = Animated.spring(ball, {
        toValue: chosenMood,
        stiffness: 210,
        damping: 22,
        mass: 1,
        useNativeDriver: false,
      })

      settling.start()
    },
    [ball, chosenMood, isDragging, isMotionReduced],
  )

  function follow(draggedMood: number) {
    ball.setValue(draggedMood)
  }

  function readTurn() {
    if (isMotionReduced) {
      return 0
    }

    const aheadBy = (shownMood - slowMood) / 14

    return Math.min(Math.max(aheadBy, -1), 1)
  }

  return { shownMood, turn: readTurn(), follow }
}

const BALL_SIDES = { sm: 52, md: 72, lg: 92 }
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const WORD_MILLISECONDS = 260
const WORD_SHIFT = 84
const SHORTEST_DRAG = 4
const SHORTEST_STRIDE = 5
const MOST_RESTS = 11

// The light in the tray: a rainy window, then a low sun. Both are thin enough
// to lie on a light and on a dark page.
const RAIN = '#5f86b3'
const SUN = '#ff9666'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      gap: design.actionGap + 4,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flexDirection: 'row',
      overflow: 'hidden',
    },
    word: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
      color: design.foreground,
      fontWeight: '600',
      textAlign: 'center',
    },
    wordSmall: {
      fontSize: design.titleSize,
      letterSpacing: -0.3,
      lineHeight: design.titleSize + 6,
    },
    wordMedium: {
      fontSize: design.titleSize + 6,
      letterSpacing: -0.6,
      lineHeight: design.titleSize + 14,
    },
    wordLarge: {
      fontSize: design.pageTitleSize,
      letterSpacing: -0.9,
      lineHeight: design.pageTitleSize + 8,
    },
    slider: {
      width: '100%',
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    sliderDisabled: {
      cursor: 'auto',
    },
    // Nothing in the slider takes a touch, so a tap is measured from its edge.
    tray: {
      position: 'absolute',
      start: 0,
      end: 0,
      overflow: 'hidden',
      backgroundColor: design.secondary,
      pointerEvents: 'none',
    },
    light: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    trayDepth: {
      boxShadow:
        'inset 0 1px 3px rgba(0, 0, 0, 0.14), inset 0 0 1px rgba(0, 0, 0, 0.12)',
    },
    rain: {
      backgroundColor: RAIN,
    },
    sun: {
      backgroundColor: SUN,
    },
    primary: {
      backgroundColor: design.primary,
    },
    runway: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    rest: {
      position: 'absolute',
      width: 4,
      height: 4,
      marginStart: -2,
      borderRadius: 2,
      backgroundColor: design.foreground,
      opacity: 0.22,
    },
    ball: {
      position: 'absolute',
      boxShadow:
        '0 1px 2px rgba(0, 0, 0, 0.16), 0 6px 16px rgba(0, 0, 0, 0.18)',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickWordLook(size: MoodSliderSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.wordSmall

    case 'md':
      return looks.wordMedium

    case 'lg':
      return looks.wordLarge
  }
}

function pickWordShift(isRightToLeft: boolean): number[] {
  if (isRightToLeft) {
    return [WORD_SHIFT, -WORD_SHIFT]
  }

  return [-WORD_SHIFT, WORD_SHIFT]
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

function keepTouch() {
  return false
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function keepInRange(mood: number): number {
  return Math.min(Math.max(mood, 0), 100)
}

// Both ends can always be reached, also when the steps do not fit in 100.
export function settleMood(mood: number, step: number): number {
  if (mood >= 100) {
    return 100
  }

  if (step <= 0) {
    return keepInRange(mood)
  }

  const nearestRest = Math.round(mood / step) * step

  return keepInRange(nearestRest)
}

export function readWordIndex(mood: number, wordCount: number): number {
  return Math.round((mood / 100) * (wordCount - 1))
}

// The places where the face can rest. Too many of them would be a dotted line.
export function listRests(step: number): number[] {
  if (step < 100 / (MOST_RESTS - 1)) {
    return []
  }

  const stepsBeforeEnd = Math.ceil(100 / step)
  const restsBeforeEnd = Array.from(
    { length: stepsBeforeEnd },
    function placeRest(_empty, restIndex) {
      return restIndex * step
    },
  )

  return [...restsBeforeEnd, 100]
}

interface MoodMove {
  startMood: number
  movedRight: number
  travel: number
  isRightToLeft: boolean
}

export function moveMood({
  startMood,
  movedRight,
  travel,
  isRightToLeft,
}: MoodMove): number {
  if (travel <= 0) {
    return startMood
  }

  const movedShare = (movedRight / travel) * 100

  if (isRightToLeft) {
    return keepInRange(startMood - movedShare)
  }

  return keepInRange(startMood + movedShare)
}

// One in a hundred cannot be seen on a face, so a key goes a little further.
function readStride(step: number): number {
  return Math.max(step, SHORTEST_STRIDE)
}

interface MoodKey {
  key: string
  mood: number
  step: number
  isRightToLeft: boolean
}

export function readKeyedMood({
  key,
  mood,
  step,
  isRightToLeft,
}: MoodKey): number | null {
  const stride = readStride(step)

  switch (key) {
    case 'ArrowUp':
      return mood + stride

    case 'ArrowDown':
      return mood - stride

    case 'ArrowRight':
      if (isRightToLeft) {
        return mood - stride
      }

      return mood + stride

    case 'ArrowLeft':
      if (isRightToLeft) {
        return mood + stride
      }

      return mood - stride

    case 'Home':
      return 0

    case 'End':
      return 100

    default:
      return null
  }
}

prepareLooks(describeLooks)
