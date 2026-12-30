// How a mood slider works. How it looks is in mood-slider.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useWords } from '../hooks/use-words'
import { AnimatedText } from '../words-and-labels/text'
import { MoodSliderFace } from './mood-slider-face'
import {
  keepInRange,
  listRests,
  moveMood,
  readKeyedMood,
  readStride,
  readWordIndex,
  settleMood,
} from './mood-slider-rules'

interface MoodSliderWords {
  awful: string
  bad: string
  okay: string
  good: string
  great: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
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

export interface MoodSliderProps {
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

interface MoodSliderRootProps extends MoodSliderProps {
  // How wide the face is in each size.
  ballSides: Record<MoodSliderSize, number>
  frameStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface MoodSliderWordRowProps {
  style: StyleProp<ViewStyle>
  wordStyle: StyleProp<TextStyle>
  sizeStyles: Record<MoodSliderSize, TextStyle>
  // How far a word slides away before the next one is shown.
  slide: number
}

interface MoodSliderTrackProps {
  frameStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface MoodSliderTrayProps {
  // How much lower than the face the tray is, above and below, as a share of it.
  insetShare: number
  style: StyleProp<ViewStyle>
  depthStyle: StyleProp<ViewStyle>
  rainStyle: StyleProp<ViewStyle>
  sunStyle: StyleProp<ViewStyle>
  primaryStyle: StyleProp<ViewStyle>
}

interface MoodSliderRunwayProps {
  style: StyleProp<ViewStyle>
  restStyle: StyleProp<ViewStyle>
  ballStyle: StyleProp<ViewStyle>
}

interface MoodWordProps {
  word: string
  // Before the shown word is -1, the shown word is 0, after it is 1.
  place: number
  slide: number
  isRightToLeft: boolean
  style: StyleProp<TextStyle>
}

interface MoodDrag {
  startX: number
  startMood: number
  isFollowing: boolean
}

interface MoodSliderState {
  label: string
  words: readonly string[]
  chosenMood: number
  shownMood: number
  turn: number
  step: number
  variant: MoodSliderVariant
  size: MoodSliderSize
  disabled: boolean
  ballSide: number
  isRightToLeft: boolean
  touches: ReturnType<typeof useSidewaysDrag> | null
  changeMood: (nextMood: number) => void
  rememberWidth: (event: LayoutChangeEvent) => void
}

const SharedMoodSlider = createContext<MoodSliderState>({
  label: '',
  words: [],
  chosenMood: 0,
  shownMood: 0,
  turn: 0,
  step: 1,
  variant: 'mood',
  size: 'md',
  disabled: false,
  ballSide: 0,
  isRightToLeft: false,
  touches: null,
  changeMood: function changeNothing() {},
  rememberWidth: function rememberNothing() {},
})

export function MoodSliderRoot({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  words: passedWords,
  step = 1,
  variant = 'mood',
  size = 'md',
  disabled = false,
  style,
  ballSides,
  frameStyle,
  disabledStyle,
  children,
}: MoodSliderRootProps) {
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const usual = useWords('moodSlider', englishWords)
  const words = passedWords ?? [
    usual.awful,
    usual.bad,
    usual.okay,
    usual.good,
    usual.great,
  ]

  const [currentMood, setCurrentMood] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isDragging, setIsDragging] = useState(false)
  const width = useRef(0)
  const drag = useRef<MoodDrag | null>(null)

  const chosenMood = settleMood(currentMood, step)
  const motion = useFaceMotion(chosenMood, isDragging)
  const ballSide = ballSides[size]

  function changeMood(nextMood: number) {
    const settledMood = settleMood(nextMood, step)

    if (disabled || settledMood == chosenMood) {
      return
    }

    vibrate('tick')
    setCurrentMood(settledMood)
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
      startMood: motion.shownMood,
      isFollowing: false,
    }
  }

  function followDrag(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedRight = event.nativeEvent.pageX - drag.current.startX

    if (Math.abs(movedRight) >= SHORTEST_DRAG) {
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
    if (drag.current?.isFollowing == false) {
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

  const touches = useSidewaysDrag({
    canStart: canDrag,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: finishDrag,
    onLose: stopDrag,
  })

  const slider = {
    label,
    words,
    chosenMood,
    shownMood: motion.shownMood,
    turn: motion.turn,
    step,
    variant,
    size,
    disabled,
    ballSide,
    isRightToLeft,
    touches,
    changeMood,
    rememberWidth,
  }

  return (
    <View style={[frameStyle, disabled && disabledStyle, style]}>
      <SharedMoodSlider.Provider value={slider}>
        {children}
      </SharedMoodSlider.Provider>
    </View>
  )
}

export function MoodSliderWordRow({
  style,
  wordStyle,
  sizeStyles,
  slide,
}: MoodSliderWordRowProps) {
  const { words, shownMood, size, isRightToLeft } = useContext(SharedMoodSlider)
  const shownWordIndex = readWordIndex(shownMood, words.length)

  return (
    <View aria-hidden={true} style={style}>
      {words.map(function showWord(word, wordIndex) {
        return (
          <MoodWord
            isRightToLeft={isRightToLeft}
            key={word}
            place={Math.sign(wordIndex - shownWordIndex)}
            slide={slide}
            style={[wordStyle, sizeStyles[size]]}
            word={word}
          />
        )
      })}
    </View>
  )
}

export function MoodSliderTrack({
  frameStyle,
  style,
  disabledStyle,
  children,
}: MoodSliderTrackProps) {
  const slider = useContext(SharedMoodSlider)
  const { ballSide, chosenMood, disabled, step, isRightToLeft } = slider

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
    slider.changeMood(nextMood)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        slider.changeMood(chosenMood + readStride(step))
        return

      case 'decrement':
        slider.changeMood(chosenMood - readStride(step))
    }
  }

  return (
    <View {...slider.touches?.frameTouches} style={frameStyle}>
      <View
        {...slider.touches?.pictureTouches}
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={slider.label}
        accessibilityRole="adjustable"
        aria-disabled={disabled}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={chosenMood}
        aria-valuetext={
          slider.words[readWordIndex(chosenMood, slider.words.length)]
        }
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={slider.rememberWidth}
        style={[
          style,
          { height: ballSide, borderRadius: ballSide / 2 },
          disabled && disabledStyle,
        ]}
        tabIndex={pickTabIndex(disabled)}
      >
        {children}
      </View>
    </View>
  )
}

export function MoodSliderTray({
  insetShare,
  style,
  depthStyle,
  rainStyle,
  sunStyle,
  primaryStyle,
}: MoodSliderTrayProps) {
  const { ballSide, shownMood, variant } = useContext(SharedMoodSlider)
  const inset = ballSide * insetShare
  const trayPlace = { top: inset, bottom: inset }
  const trayCorners = { borderRadius: ballSide / 4 }

  function drawLight() {
    switch (variant) {
      case 'primary':
        return (
          <View
            style={[styles.light, primaryStyle, { opacity: shownMood / 350 }]}
          />
        )

      case 'mood':
        return (
          <>
            <View
              style={[
                styles.light,
                rainStyle,
                { opacity: Math.max(50 - shownMood, 0) / 110 },
              ]}
            />
            <View
              style={[
                styles.light,
                sunStyle,
                { opacity: Math.max(shownMood - 50, 0) / 100 },
              ]}
            />
          </>
        )
    }
  }

  return (
    <View style={[style, trayPlace, trayCorners]}>
      {drawLight()}
      <View style={[styles.light, depthStyle, trayCorners]} />
    </View>
  )
}

export function MoodSliderRunway({
  style,
  restStyle,
  ballStyle,
}: MoodSliderRunwayProps) {
  const { ballSide, shownMood, step, turn } = useContext(SharedMoodSlider)
  const runwayEnds = { start: ballSide / 2, end: ballSide / 2 }
  const ballShape = {
    width: ballSide,
    height: ballSide,
    marginStart: -ballSide / 2,
    borderRadius: ballSide / 2,
  }

  return (
    <View style={[style, runwayEnds]}>
      {listRests(step).map(function showRest(restingMood) {
        return (
          <View
            key={restingMood}
            style={[restStyle, { start: `${restingMood}%` }]}
          />
        )
      })}

      <View style={[ballStyle, ballShape, { start: `${shownMood}%` }]}>
        <MoodSliderFace mood={shownMood / 100} side={ballSide} turn={turn} />
      </View>
    </View>
  )
}

// The words lie side by side like a ribbon, and the shown one is in the middle.
function MoodWord({ word, place, slide, isRightToLeft, style }: MoodWordProps) {
  const timeScale = useTimeScale()
  const movingPlace = useAnimatedValue(place)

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
    outputRange: pickWordShift(slide, isRightToLeft),
  })

  return (
    <AnimatedText
      numberOfLines={1}
      style={[style, { opacity, transform: [{ translateX }] }]}
    >
      {word}
    </AnimatedText>
  )
}

// The face looks where it goes: a slower point follows the ball, and the ball
// turns by how far it is ahead of that point.
function useFaceMotion(chosenMood: number, isDragging: boolean) {
  const isMotionReduced = useReducedMotion()
  const [shownMood, setShownMood] = useState(chosenMood)
  const [slowMood, setSlowMood] = useState(chosenMood)
  const ball = useAnimatedValue(chosenMood)
  const slowPoint = useAnimatedValue(chosenMood)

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

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const WORD_MILLISECONDS = 260
const SHORTEST_DRAG = 4

function pickWordShift(slide: number, isRightToLeft: boolean): number[] {
  if (isRightToLeft) {
    return [slide, -slide]
  }

  return [-slide, slide]
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

const styles = StyleSheet.create({
  light: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
