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
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from './design-provider'
import { useDirection } from './direction'
import { MovingNumber, type NumberEffect } from './moving-number'
import {
  CASE_LONG,
  readMarkerAlong,
  STAGE_ACROSS,
  STEP_PIXELS,
  TapeDrawing,
  type TapeMeasureLayout,
} from './tape-measure-drawing'
import { readKeyTarget, resistAtEnds, settleOnStep } from './tape-measure-scale'
import { Text } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type { TapeMeasureLayout }

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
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
  style,
}: TapeMeasureProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const labels = useWords('tapeMeasure', englishWords, { length: label })
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const scale = { min, max, step }
  const isVertical = layout == 'vertical'

  const [storedValue, setStoredValue] = useState(defaultValue ?? min)
  const held = settleOnStep(value ?? storedValue, scale)
  const [position, setPosition] = useState(held)
  const [motion, setMotion] = useState<TapeMotion>('still')
  const [width, setWidth] = useState(320)

  const [tape] = useState(function createTape() {
    return new Animated.Value(held)
  })

  const reported = useRef(held)
  const shownStep = useRef(step)
  const drag = useRef({
    step,
    startPosition: held,
    startPixel: 0,
    lastPixel: 0,
    lastTime: 0,
    speed: 0,
  })

  let shownValue = held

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
      setStoredValue(shownValue)
      onValueChange?.(shownValue)
    },
    [motion, shownValue, onValueChange, vibrate],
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
        reported.current = held
        tape.stopAnimation()
        tape.setValue(held)
        setMotion('still')
        return
      }

      if (motion == 'still') {
        reported.current = held
        glide({ tape, target: held, timeScale })
      }
    },
    [held, step, motion, tape, timeScale],
  )

  const asked = value ?? storedValue
  const toldMove = useRef('')

  // New limits or a new step can move the measure. The app has to hear where.
  useEffect(
    function tellMovedValue() {
      if (asked == held) {
        toldMove.current = ''
        return
      }

      const move = `${asked}>${held}`

      if (motion != 'still' || toldMove.current == move) {
        return
      }

      toldMove.current = move
      reported.current = held
      setStoredValue(held)
      onValueChange?.(held)
    },
    [asked, held, motion, onValueChange],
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
      startPosition: held,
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

  function moveTo(target: number) {
    if (disabled) {
      return
    }

    tape.stopAnimation()
    setMotion('still')

    if (target == held) {
      return
    }

    reported.current = target
    setStoredValue(target)
    onValueChange?.(target)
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
      return { min, max, now: shownValue, text: spokenWords }
    }

    return { text: spokenWords }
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
  const words = formatValue(shownValue)
  const spokenWords = `${words} ${unitLabel}`.trim()

  return (
    <View
      style={[
        looks.bench,
        isVertical && looks.uprightBench,
        disabled && looks.disabled,
        style,
      ]}
    >
      <View
        aria-hidden={true}
        style={[
          looks.readout,
          isVertical == false && readoutPlace,
          isVertical && looks.sideReadout,
        ]}
      >
        <View>
          <MovingNumber
            effect={numberEffect}
            numberOfLines={1}
            style={looks.figure}
          >
            {words}
          </MovingNumber>
          {unitLabel != '' && (
            <Text numberOfLines={1} style={looks.unit}>
              {unitLabel}
            </Text>
          )}
        </View>
      </View>

      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityValue={describeForScreenReader()}
        accessible={true}
        aria-disabled={disabled}
        aria-label={labels.length}
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={rememberWidth}
        onResponderGrant={grab}
        onResponderMove={pull}
        onResponderRelease={release}
        onResponderTerminate={takeBack}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canPull}
        role="slider"
        style={[looks.stage, isVertical && looks.uprightStage]}
        tabIndex={0}
      >
        <View aria-hidden={true} style={looks.drawing}>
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      // The bench clips, so the focus ring is drawn inside the stage.
      outlineOffset: -3,
      borderRadius: design.radiusMedium,
      height: STAGE_ACROSS,
      cursor: 'pointer',
      touchAction: 'pan-y',
    },
    uprightStage: {
      width: STAGE_ACROSS,
      height: VERTICAL_LONG,
      touchAction: 'none',
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: 0,
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
