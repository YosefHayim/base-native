import { useEffect, useEffectEvent, useRef, useState } from 'react'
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
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useWords } from '../hooks/use-words'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import {
  CASE_LONG,
  readMarkerAlong,
  STAGE_ACROSS,
  STEP_PIXELS,
  TapeDrawing,
  type TapeMeasureLayout,
} from './tape-measure-drawing'
import { readKeyTarget, resistAtEnds, settleOnStep } from './tape-measure-scale'

export type { TapeMeasureLayout }

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    tapeMeasure: TapeMeasureWords
  }
}

interface TapeMeasureWords {
  length: string
}

const englishWords = {
  // Only heard, with a screen reader.
  length: 'Length',
}

interface TapeMeasureProps {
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

// "settled" is a thrown tape that has arrived and still has to tell its step.
type TapeMotion = 'still' | 'pulled' | 'settled'

interface Glide {
  tape: Animated.Value
  target: number
  timeScale: number
  whenThere?: () => void
}

// A flick carries the tape this far, in milliseconds of its last speed.
const CARRY_MILLISECONDS = 160
const SETTLE_MILLISECONDS = 420
// A finger that rested this long before it lifted throws nothing.
const RESTED_MILLISECONDS = 80
const VERTICAL_LONG = 340

export function TapeMeasure({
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
}: TapeMeasureProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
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
    length = VERTICAL_LONG
  }

  // As wide on each side of the marker, so the figure stands right above it.
  const readoutPlace = { width: 2 * (length - readMarkerAlong(length)) }
  const writtenValue = formatValue(shownValue)
  const spokenWords = `${writtenValue} ${unitLabel}`.trim()

  return (
    <View
      style={[
        styles.bench,
        isVertical && styles.uprightBench,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View
        aria-hidden={true}
        style={[
          styles.readout,
          isVertical == false && readoutPlace,
          isVertical && styles.sideReadout,
        ]}
      >
        <View>
          <MovingNumber
            effect={numberEffect}
            numberOfLines={1}
            style={styles.figure}
          >
            {writtenValue}
          </MovingNumber>
          {unitLabel != '' && (
            <Text numberOfLines={1} style={styles.unit}>
              {unitLabel}
            </Text>
          )}
        </View>
      </View>

      <View {...frameTouches}>
        <View
          {...pictureTouches}
          accessibilityActions={ADJUST_ACTIONS}
          {...describeForScreenReader()}
          accessible={true}
          aria-disabled={disabled}
          aria-label={words.length}
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          role="slider"
          style={[styles.stage, isVertical && styles.uprightStage]}
          tabIndex={0}
        >
          <View aria-hidden={true} style={styles.drawing}>
            <TapeDrawing
              accent={design.primary}
              formatTick={formatTick}
              isRightToLeft={isRightToLeft}
              layout={layout}
              length={length}
              majorEvery={majorEvery}
              position={position}
              step={step}
            />
          </View>
        </View>
      </View>
    </View>
  )
}

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bench: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      paddingTop: 18,
      paddingBottom: 14,
      gap: 8,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      userSelect: 'none',
    },
    uprightBench: {
      flexDirection: 'row-reverse',
      justifyContent: 'center',
      paddingTop: 0,
      paddingBottom: 0,
      gap: 12,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    readout: {
      alignSelf: 'flex-end',
      alignItems: 'center',
    },
    sideReadout: {
      alignSelf: 'auto',
      justifyContent: 'center',
      width: 130,
      paddingBottom: CASE_LONG,
    },
    figure: {
      color: design.foreground,
      fontSize: 44,
      lineHeight: 52,
      fontWeight: '600',
      letterSpacing: -1.5,
      fontVariant: ['tabular-nums'],
    },
    // Hangs beside the figure, so it does not push the figure off the marker.
    unit: {
      position: 'absolute',
      start: '100%',
      bottom: 9,
      width: 64,
      marginStart: 6,
      color: design.mutedForeground,
      fontSize: design.titleSize,
      fontWeight: '500',
    },
    stage: {
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
      height: STAGE_ACROSS,
      cursor: 'pointer',
      ...scrollsUpAndDown,
    },
    uprightStage: {
      width: STAGE_ACROSS,
      height: VERTICAL_LONG,
      ...neverScrolls,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: 0,
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
