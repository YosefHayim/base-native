import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { keepBetween } from '../device/keep-between'
import { KEEP_FINGER } from '../device/keep-finger'
import { keepsLeftOnLeft } from '../device/keeps-left-on-left'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useSprungNumber } from '../hooks/use-sprung-number'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import {
  countDecimals,
  feelTurn,
  keepNearScale,
  keepOnStep,
  readAngleChange,
  readFingerAngle,
  readTurnOfValue,
  readValueAfterKey,
  readValueAtTurn,
} from '../sliders/dial-turn'
import {
  keepRecentMoves,
  readFlickSpeed,
  type WheelMove,
} from '../sliders/wheel-picker-roll'
import { Text } from '../words-and-labels/text'
import {
  BUTTON_SHARE,
  MARK_SHARE,
  ShutterButtonDrawing,
  ShutterWheelDrawing,
} from './shutter-wheel-drawing'
import {
  createWheelScale,
  listWheelMarks,
  readRestingValue,
  type WheelMark,
} from './shutter-wheel-turn'

export type ShutterWheelSize = 'sm' | 'md' | 'lg'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    shutterWheel: ShutterWheelWords
  }
}

interface ShutterWheelWords {
  start: string
  stop: string
}

const englishWords = {
  // Only heard, with a screen reader.
  start: 'Start',
  stop: 'Stop',
}

interface ShutterWheelProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  format?: (value: number) => string
  running?: boolean
  defaultRunning?: boolean
  onRunningChange?: (isRunning: boolean) => void
  runningText?: string
  progress?: number
  startLabel?: string
  stopLabel?: string
  size?: ShutterWheelSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface WheelHold {
  centerX: number
  centerY: number
  fingerAngle: number
  turn: number
  moves: readonly WheelMove[]
}

export function ShutterWheel({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 1,
  max = 60,
  step = 1,
  unit = '',
  format,
  running,
  defaultRunning = false,
  onRunningChange,
  runningText,
  progress = 0,
  startLabel,
  stopLabel,
  size = 'md',
  disabled = false,
  style,
}: ShutterWheelProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const words = useWords('shutterWheel', englishWords, {
    start: startLabel,
    stop: stopLabel,
  })

  const [chosenValue, setChosenValue] = useOwnValue(
    value,
    defaultValue ?? min,
    onValueChange,
  )
  const [isRunning, changeRunning] = useOwnValue(
    running,
    defaultRunning,
    onRunningChange,
  )
  const [heldTurn, setHeldTurn] = useState<number | null>(null)
  const hold = useRef<WheelHold | null>(null)
  const isTurnedByHand = useRef(false)

  const isWheelLocked = disabled || isRunning || max <= min

  const range = { min, max, step }
  const longestLabel = Math.max(
    writeOnRange(min).length,
    writeOnRange(max).length,
  )
  const scale = createWheelScale(range, longestLabel)
  const side = SIDES[size]

  const turn = useSprungNumber({
    target: readTargetTurn(),
    isHeld: heldTurn != null,
  })
  const shownPercent = useSprungNumber({
    target: keepBetween(progress, 0, 1) * 100,
    isHeld: false,
  })

  // While the wheel still rolls, this is the value that passes the pointer.
  const passingValue = readValueAtTurn(turn, scale)

  function writeOnRange(amount: number) {
    if (format != null) {
      return format(amount)
    }

    return amount.toFixed(countDecimals({ ...range, sweep: 0 }))
  }

  function readTargetTurn() {
    if (heldTurn == null) {
      return readTurnOfValue(chosenValue, scale)
    }

    return feelTurn(heldTurn, scale)
  }

  useEffect(
    function feelPassingValue() {
      if (isTurnedByHand.current) {
        vibrate('tick')
      }

      if (passingValue == chosenValue && heldTurn == null) {
        isTurnedByHand.current = false
      }
    },
    [passingValue, chosenValue, heldTurn, vibrate],
  )

  function changeValue(nextValue: number) {
    if (isWheelLocked || nextValue == chosenValue) {
      return
    }

    isTurnedByHand.current = true
    setChosenValue(nextValue)
  }

  function canTakeTouch() {
    return isWheelLocked == false
  }

  function startHold(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const across = locationX - side / 2
    const down = locationY - side / 2

    hold.current = {
      centerX: pageX - across,
      centerY: pageY - down,
      fingerAngle: readFingerAngle(across, down),
      turn,
      moves: [],
    }

    setHeldTurn(turn)

    return KEEP_FINGER
  }

  // The values lie on the wheel and follow the finger, so pulling them to the
  // left brings the next one under the pointer.
  function followHold(event: GestureResponderEvent) {
    if (hold.current == null) {
      return
    }

    const { pageX, pageY, timestamp } = event.nativeEvent
    const across = pageX - hold.current.centerX
    const down = pageY - hold.current.centerY
    const fingerAngle = readFingerAngle(across, down)
    const change = readAngleChange(hold.current.fingerAngle, fingerAngle)
    const nextTurn = keepNearScale(hold.current.turn - change, scale.sweep)
    const moves = [...hold.current.moves, { at: timestamp, travel: nextTurn }]

    hold.current.fingerAngle = fingerAngle
    hold.current.turn = nextTurn
    hold.current.moves = keepRecentMoves(moves, timestamp)

    setHeldTurn(nextTurn)
    changeValue(readValueAtTurn(nextTurn, scale))
  }

  function letGo(event: GestureResponderEvent) {
    if (hold.current != null) {
      const { moves, turn: lastTurn } = hold.current
      const speed = readFlickSpeed(moves, event.nativeEvent.timestamp)

      changeValue(readRestingValue({ turn: lastTurn, speed, scale }))
    }

    hold.current = null
    setHeldTurn(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextValue = readValueAfterKey({
      key: event.nativeEvent.key,
      value: chosenValue,
      scale,
    })

    if (nextValue == null) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    changeValue(nextValue)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeValue(keepOnStep(chosenValue + step, scale))
        return

      case 'decrement':
        changeValue(keepOnStep(chosenValue - step, scale))
    }
  }

  function handleButtonPress() {
    if (isRunning) {
      vibrate('tick')
    } else {
      vibrate('success')
    }

    changeRunning(isRunning == false)
  }

  const spokenValue = `${writeOnRange(chosenValue)} ${unit}`.trim()
  const roundShape = { width: side, height: side, borderRadius: side / 2 }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      return {
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': chosenValue,
        'aria-valuetext': spokenValue,
      }
    }

    return { 'aria-valuetext': spokenValue }
  }

  let buttonLabel = `${words.start}, ${spokenValue}`
  let buttonText = writeOnRange(passingValue)
  let buttonUnit = unit

  if (isRunning) {
    buttonLabel = words.stop
  }

  if (isRunning && runningText != null) {
    buttonText = runningText
    buttonUnit = ''
  }

  return (
    <View style={[styles.outside, style]}>
      <View style={[roundShape, disabled && styles.disabled]}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          aria-disabled={isWheelLocked}
          {...describeForScreenReader()}
          accessible
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onResponderGrant={startHold}
          onResponderMove={followHold}
          onResponderRelease={letGo}
          onResponderTerminate={letGo}
          onResponderTerminationRequest={keepTouch}
          onStartShouldSetResponder={canTakeTouch}
          style={[
            styles.wheel,
            roundShape,
            isWheelLocked && styles.lockedWheel,
          ]}
          tabIndex={pickTabIndex(isWheelLocked)}
        >
          <View style={styles.layer}>
            <ShutterWheelDrawing
              percent={pickShownPercent(isRunning, shownPercent)}
              side={side}
              turn={turn}
            />
          </View>

          <View
            style={[
              styles.layer,
              keepsLeftOnLeft(),
              isRunning && styles.lockedMarks,
            ]}
          >
            {listWheelMarks(turn, scale).map(function showMark(mark) {
              return (
                <EngravedMark
                  key={mark.value}
                  mark={mark}
                  text={writeOnRange(mark.value)}
                  wheelSide={side}
                />
              )
            })}
          </View>
        </View>

        <View pointerEvents="box-none" style={styles.middle}>
          <ShutterButton
            disabled={disabled}
            iconName={pickButtonIcon(isRunning)}
            label={buttonLabel}
            onPress={handleButtonPress}
            side={side * BUTTON_SHARE}
            text={buttonText}
            unit={buttonUnit}
          />
        </View>
      </View>
    </View>
  )
}

interface EngravedMarkProps {
  mark: WheelMark
  text: string
  wheelSide: number
}

function EngravedMark({ mark, text, wheelSide }: EngravedMarkProps) {
  const styles = useStyles(createStyles)
  const radians = (mark.angle * Math.PI) / 180
  const radius = wheelSide * MARK_SHARE
  const fontSize = wheelSide * MARK_FONT_SHARE

  const place = {
    left:
      roundForPage(wheelSide / 2 + Math.sin(radians) * radius) - MARK_WIDTH / 2,
    top:
      roundForPage(wheelSide / 2 - Math.cos(radians) * radius) -
      MARK_HEIGHT / 2,
    transform: [{ rotate: `${roundForPage(mark.angle)}deg` }],
  }
  const isChosen = Math.abs(mark.angle) < CHOSEN_WITHIN_DEGREES

  return (
    <View style={[styles.mark, place]}>
      <Text
        allowFontScaling={false}
        numberOfLines={1}
        style={[styles.markText, { fontSize }, isChosen && styles.chosenMark]}
      >
        {text}
      </Text>
    </View>
  )
}

interface ShutterButtonProps {
  label: string
  text: string
  unit: string
  iconName: IconName
  side: number
  disabled: boolean
  onPress: () => void
}

function ShutterButton({
  label,
  text,
  unit,
  iconName,
  side,
  disabled,
  onPress,
}: ShutterButtonProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const depth = useAnimatedValue(0)

  function moveTo(nextDepth: number) {
    if (timeScale == 0) {
      depth.setValue(nextDepth)
      return
    }

    const movement = Animated.spring(depth, {
      toValue: nextDepth,
      ...pickButtonSpring(nextDepth),
      useNativeDriver: canUseNativeDriver(),
    })

    movement.start()
  }

  function goDown() {
    moveTo(1)
  }

  function comeUp() {
    moveTo(0)
  }

  const scale = depth.interpolate({
    inputRange: [0, 1],
    outputRange: [1, PRESSED_SCALE],
  })
  const shade = depth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, PRESSED_SHADE],
    extrapolate: 'clamp',
  })

  const roundShape = { width: side, height: side, borderRadius: side / 2 }
  const fontSize = pickNumberSize(text, side)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={goDown}
      onPressOut={comeUp}
      style={roundShape}
    >
      <Animated.View
        style={[styles.button, roundShape, { transform: [{ scale }] }]}
      >
        <View style={styles.layer}>
          <ShutterButtonDrawing side={side} />
        </View>

        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[styles.number, { fontSize, lineHeight: fontSize * 1.15 }]}
        >
          {text}
        </Text>
        {unit != '' && (
          <Text allowFontScaling={false} numberOfLines={1} style={styles.unit}>
            {unit}
          </Text>
        )}
        <View style={styles.icon}>
          <Icon
            color="primaryForeground"
            height={side * ICON_SHARE}
            name={iconName}
            width={side * ICON_SHARE}
          />
        </View>

        <Animated.View
          pointerEvents="none"
          style={[styles.pressedShade, roundShape, { opacity: shade }]}
        />
      </Animated.View>
    </Pressable>
  )
}

const SIDES = { sm: 200, md: 248, lg: 296 }

const MARK_WIDTH = 72
const MARK_HEIGHT = 20
const MARK_FONT_SHARE = 0.056
const CHOSEN_WITHIN_DEGREES = 8

const PRESSED_SCALE = 0.93
const PRESSED_SHADE = 0.18
// The shade of a pressed button is the same in every design.
const SHADE = '#000000'
const ICON_SHARE = 0.15

// The number fills this much of the button, and a digit is this wide.
const NUMBER_ROOM = 0.68
const LARGEST_NUMBER = 0.32
const LETTER_WIDTH = 0.58

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

// Down it stops hard, on its way up it swings once.
function pickButtonSpring(depth: number) {
  if (depth == 1) {
    return { stiffness: 1200, damping: 60, mass: 1 }
  }

  return { stiffness: 520, damping: 17, mass: 1 }
}

function pickNumberSize(text: string, buttonSide: number): number {
  const fittingSize = (buttonSide * NUMBER_ROOM) / (text.length * LETTER_WIDTH)

  return Math.min(fittingSize, buttonSide * LARGEST_NUMBER)
}

function pickButtonIcon(isRunning: boolean): IconName {
  if (isRunning) {
    return 'stop'
  }

  return 'play'
}

function pickShownPercent(isRunning: boolean, percent: number) {
  if (isRunning) {
    return percent
  }

  return null
}

function pickTabIndex(isLocked: boolean) {
  if (isLocked) {
    return -1
  }

  return 0
}

function keepTouch() {
  return false
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPage(amount: number): number {
  return Math.round(amount * 100) / 100
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignItems: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    wheel: {
      ...neverScrolls,
      boxShadow: design.panelShadow,
      cursor: 'pointer',
      userSelect: 'none',
    },
    lockedWheel: {
      cursor: 'auto',
    },
    // Only the wheel itself takes touches, so a finger is measured from its edge.
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      pointerEvents: 'none',
    },
    lockedMarks: {
      opacity: 0.35,
    },
    mark: {
      position: 'absolute',
      width: MARK_WIDTH,
      height: MARK_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    markText: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    chosenMark: {
      color: design.foreground,
      fontWeight: '700',
    },
    middle: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    button: {
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    number: {
      color: design.primaryForeground,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.8,
    },
    unit: {
      marginTop: -2,
      color: design.primaryForeground,
      fontSize: design.labelSize - 1,
      opacity: 0.75,
    },
    icon: {
      marginTop: 6,
    },
    pressedShade: {
      position: 'absolute',
      top: 0,
      left: 0,
      backgroundColor: SHADE,
    },
  })

  return styles
}

prepareStyles(createStyles)
