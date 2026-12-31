// How a tape measure works. How it looks is in tape-measure.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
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
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  readMarkerAlong,
  STEP_PIXELS,
  TapeDrawing,
  type TapeMeasureLayout,
} from './drawing'
import { readKeyTarget, resistAtEnds, settleOnStep } from './scale'
import { englishWords, type TapeMeasureWords } from './words'

export interface TapeMeasureProps {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  majorEvery?: number
  label?: string
  unitLabel?: string
  formatValue?: (value: number) => string
  formatTick?: (value: number) => string
  numberEffect?: NumberEffect
  layout?: TapeMeasureLayout
  disabled?: boolean
  words?: SomeWords<TapeMeasureWords>
  style?: StyleProp<ViewStyle>
}

interface TapeMeasureRootProps extends TapeMeasureProps {
  // How long the tape is when it stands upright.
  uprightLength: number
  frameStyle: StyleProp<ViewStyle>
  uprightFrameStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface TapeMeasureReadoutProps {
  style: StyleProp<ViewStyle>
  uprightStyle: StyleProp<ViewStyle>
  figureStyle: StyleProp<TextStyle>
  unitStyle: StyleProp<TextStyle>
}

interface TapeMeasureTapeProps {
  // The colour of the marker.
  accent: string
  style: StyleProp<ViewStyle>
  uprightStyle: StyleProp<ViewStyle>
}

// "settled" is a thrown tape that has arrived and still has to tell its step.
type TapeMotion = 'still' | 'pulled' | 'settled'

interface Glide {
  tape: Animated.Value
  target: number
  timeScale: number
  whenThere?: () => void
}

interface TapeState {
  position: number
  step: number
  majorEvery: number
  length: number
  layout: TapeMeasureLayout
  isRightToLeft: boolean
  writtenValue: string
  unitLabel: string
  numberEffect: NumberEffect | undefined
  formatTick: (value: number) => string
  // Everything the stage needs to be pulled, pressed and read aloud.
  disabled: boolean
  stageProps: object
  frameTouches: object
}

const SharedTape = createContext<TapeState>({
  position: 0,
  step: 1,
  majorEvery: 10,
  length: 0,
  layout: 'horizontal',
  isRightToLeft: false,
  writtenValue: '',
  unitLabel: '',
  numberEffect: undefined,
  formatTick: String,
  disabled: false,
  stageProps: {},
  frameTouches: {},
})

// A flick carries the tape this far, in milliseconds of its last speed.
const CARRY_MILLISECONDS = 160
const SETTLE_MILLISECONDS = 420
// A finger that rested this long before it lifted throws nothing.
const RESTED_MILLISECONDS = 80

export function TapeMeasureRoot({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 300,
  step = 1,
  majorEvery = 10,
  label,
  unitLabel = '',
  formatValue = String,
  formatTick = String,
  numberEffect,
  layout = 'horizontal',
  disabled = false,
  words: passedWords,
  style,
  uprightLength,
  frameStyle,
  uprightFrameStyle,
  disabledStyle,
  children,
}: TapeMeasureRootProps) {
  const vibrate = useVibration()
  const words = useWords('tapeMeasure', englishWords, {
    ...passedWords,
    length: label ?? passedWords?.length,
  })
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const scale = { min, max, step }
  const isVertical = layout == 'vertical'

  const [asked, changeLength] = useOwnValue(
    value,
    defaultValue ?? min,
    onValueChange,
  )
  const changeLengthInEffect = useEffectEvent(changeLength)
  const settledValue = settleOnStep(asked, scale)
  const [position, setPosition] = useState(settledValue)
  const [motion, setMotion] = useState<TapeMotion>('still')
  const [width, setWidth] = useState(320)

  const tape = useAnimatedValue(settledValue)

  const reported = useRef(settledValue)
  const shownStep = useRef(step)
  const drag = useRef({
    step,
    startPosition: settledValue,
    startPixel: 0,
    lastPixel: 0,
    lastTime: 0,
    speed: 0,
  })

  let shownValue = settledValue

  if (motion != 'still') {
    shownValue = settleOnStep(position, scale)
  }

  useEffect(
    function followTape() {
      const listener = tape.addListener(function showPosition(moved) {
        setPosition(moved.value)
      })

      return function stopFollowingTape() {
        tape.removeListener(listener)
        tape.stopAnimation()
      }
    },
    [tape],
  )

  // What is shown is what the app hears, even when its limits change mid pull.
  useEffect(
    function tellShownStep() {
      if (motion == 'still' || shownValue == reported.current) {
        return
      }

      reported.current = shownValue
      vibrate('tick')
      changeLengthInEffect(shownValue)
    },
    [motion, shownValue, vibrate],
  )

  // One frame later, so the app has taken the last step before it is read back.
  useEffect(
    function restAfterLastStep() {
      if (motion != 'settled') {
        return
      }

      const frame = requestAnimationFrame(function rest() {
        setMotion('still')
      })

      return function forgetRest() {
        cancelAnimationFrame(frame)
      }
    },
    [motion],
  )

  useEffect(
    function followHeldValue() {
      // Another step means another unit, so a pull or a throw that began in
      // the old one is dropped.
      if (shownStep.current != step) {
        shownStep.current = step
        reported.current = settledValue
        tape.stopAnimation()
        tape.setValue(settledValue)
        setMotion('still')
        return
      }

      if (motion == 'still') {
        reported.current = settledValue
        glide({ tape, target: settledValue, timeScale })
      }
    },
    [settledValue, step, motion, tape, timeScale],
  )

  const toldMove = useRef('')

  // New limits or a new step can move the measure. The app has to hear where.
  useEffect(
    function tellMovedValue() {
      if (asked == settledValue) {
        toldMove.current = ''
        return
      }

      const move = `${asked}>${settledValue}`

      if (motion != 'still' || toldMove.current == move) {
        return
      }

      toldMove.current = move
      reported.current = settledValue
      changeLengthInEffect(settledValue)
    },
    [asked, settledValue, motion],
  )

  // Pixels counted away from the case, which is the way that pulls the tape out.
  function readPixel(event: GestureResponderEvent) {
    if (isVertical) {
      return -event.nativeEvent.pageY
    }

    if (isRightToLeft) {
      return -event.nativeEvent.pageX
    }

    return event.nativeEvent.pageX
  }

  function readPulledPosition(pixel: number) {
    const pulledPixels = pixel - drag.current.startPixel

    return drag.current.startPosition + (pulledPixels / STEP_PIXELS) * step
  }

  function canPull() {
    return disabled == false
  }

  function grab(event: GestureResponderEvent) {
    const pixel = readPixel(event)

    drag.current = {
      step,
      startPosition: settledValue,
      startPixel: pixel,
      lastPixel: pixel,
      lastTime: event.nativeEvent.timestamp,
      speed: 0,
    }

    tape.stopAnimation(function startFrom(stoppedAt) {
      drag.current.startPosition = stoppedAt
      setPosition(stoppedAt)
    })
    setMotion('pulled')
  }

  function pull(event: GestureResponderEvent) {
    if (drag.current.step != step) {
      return
    }

    const pixel = readPixel(event)
    const { timestamp } = event.nativeEvent
    const passed = timestamp - drag.current.lastTime

    if (passed > 0) {
      drag.current.speed = (pixel - drag.current.lastPixel) / passed
      drag.current.lastPixel = pixel
      drag.current.lastTime = timestamp
    }

    const resisted = resistAtEnds(readPulledPosition(pixel), scale)

    tape.setValue(resisted)
  }

  function release(event: GestureResponderEvent) {
    if (drag.current.step != step) {
      return
    }

    const rested = event.nativeEvent.timestamp - drag.current.lastTime
    let carried = readPulledPosition(readPixel(event))

    if (isMotionReduced == false && rested < RESTED_MILLISECONDS) {
      const carriedPixels = drag.current.speed * CARRY_MILLISECONDS

      carried += (carriedPixels / STEP_PIXELS) * step
    }

    glide({
      tape,
      target: settleOnStep(carried, scale),
      timeScale,
      whenThere: arrive,
    })
  }

  // The page took the finger to scroll: the pull never happened.
  function takeBack() {
    glide({
      tape,
      target: settleOnStep(drag.current.startPosition, scale),
      timeScale,
      whenThere: arrive,
    })
  }

  function arrive() {
    setMotion('settled')
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    alsoGoesUpOrDown: isVertical,
    canStart: canPull,
    onStart: grab,
    onMove: pull,
    onEnd: release,
    onLose: takeBack,
  })

  function moveTo(target: number) {
    if (disabled) {
      return
    }

    tape.stopAnimation()
    setMotion('still')

    if (target == settledValue) {
      return
    }

    reported.current = target
    changeLength(target)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const target = readKeyTarget(event.nativeEvent.key, shownValue, {
      ...scale,
      pageSteps: majorEvery,
      isRightToLeft,
    })

    if (target == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    moveTo(target)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      moveTo(settleOnStep(shownValue + step, scale))
    }

    if (event.nativeEvent.actionName == 'decrement') {
      moveTo(settleOnStep(shownValue - step, scale))
    }
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      return {
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': shownValue,
        'aria-valuetext': spokenWords,
      }
    }

    return { 'aria-valuetext': spokenWords }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  let length = width

  if (isVertical) {
    length = uprightLength
  }

  const writtenValue = formatValue(shownValue)
  const spokenWords = `${writtenValue} ${unitLabel}`.trim()

  const stageProps = {
    ...pictureTouches,
    accessibilityActions: ADJUST_ACTIONS,
    ...describeForScreenReader(),
    accessible: true,
    'aria-disabled': disabled,
    'aria-label': words.length,
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    onLayout: rememberWidth,
    role: 'slider' as const,
    tabIndex: 0 as const,
  }

  const shownTape = {
    position,
    step,
    majorEvery,
    length,
    layout,
    isRightToLeft,
    writtenValue,
    unitLabel,
    numberEffect,
    formatTick,
    disabled,
    stageProps,
    frameTouches,
  }

  return (
    <View
      style={[
        frameStyle,
        isVertical && uprightFrameStyle,
        disabled && disabledStyle,
        style,
      ]}
    >
      <SharedTape.Provider value={shownTape}>{children}</SharedTape.Provider>
    </View>
  )
}

export function TapeMeasureReadout({
  style,
  uprightStyle,
  figureStyle,
  unitStyle,
}: TapeMeasureReadoutProps) {
  const { layout, length, writtenValue, unitLabel, numberEffect } =
    useContext(SharedTape)
  const isVertical = layout == 'vertical'

  // As wide on each side of the marker, so the figure stands right above it.
  const readoutPlace = { width: 2 * (length - readMarkerAlong(length)) }

  return (
    <View
      aria-hidden={true}
      style={[
        style,
        isVertical == false && readoutPlace,
        isVertical && uprightStyle,
      ]}
    >
      <View>
        <MovingNumber
          effect={numberEffect}
          numberOfLines={1}
          style={figureStyle}
        >
          {writtenValue}
        </MovingNumber>
        {unitLabel != '' && (
          <Text numberOfLines={1} style={unitStyle}>
            {unitLabel}
          </Text>
        )}
      </View>
    </View>
  )
}

export function TapeMeasureTape({
  accent,
  style,
  uprightStyle,
}: TapeMeasureTapeProps) {
  const shown = useContext(SharedTape)
  const isVertical = shown.layout == 'vertical'

  return (
    <BackSwipeHold disabled={shown.disabled}>
      <View {...shown.frameTouches}>
        <View {...shown.stageProps} style={[style, isVertical && uprightStyle]}>
          <View aria-hidden={true} style={styles.drawing}>
            <TapeDrawing
              accent={accent}
              formatTick={shown.formatTick}
              isRightToLeft={shown.isRightToLeft}
              layout={shown.layout}
              length={shown.length}
              majorEvery={shown.majorEvery}
              position={shown.position}
              step={shown.step}
            />
          </View>
        </View>
      </View>
    </BackSwipeHold>
  )
}

function glide({ tape, target, timeScale, whenThere }: Glide) {
  const movement = Animated.timing(tape, {
    toValue: target,
    duration: SETTLE_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: false,
  })

  movement.start(function finishGlide({ finished }) {
    if (finished) {
      whenThere?.()
    }
  })
}

const styles = StyleSheet.create({
  drawing: {
    position: 'absolute',
    top: 0,
    start: 0,
    pointerEvents: 'none',
  },
})
