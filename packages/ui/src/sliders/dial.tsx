import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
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
import { KEEP_FINGER } from '../device/keep-finger'
import { neverScrolls } from '../device/web-touches'
import { useOwnValue } from '../hooks/use-own-value'
import { useSprungNumber } from '../hooks/use-sprung-number'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { DialDrawing, FACE_SHARE, KNOB_SHARE } from './dial-drawing'
import {
  countDecimals,
  feelTurn,
  keepNearScale,
  keepOnStep,
  readAngleChange,
  readFingerAngle,
  readTurnAtAngle,
  readTurnOfValue,
  readValueAfterKey,
  readValueAtTurn,
} from './dial-turn'

export type DialSize = 'sm' | 'md' | 'lg'

interface DialProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  format?: (value: number) => string
  numberEffect?: NumberEffect
  sweep?: number
  size?: DialSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface KnobDrag {
  centerX: number
  centerY: number
  fingerAngle: number
  turn: number
}

export function Dial({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  format,
  numberEffect,
  sweep = 270,
  size = 'md',
  disabled = false,
  style,
}: DialProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const [shownValue, setShownValue] = useOwnValue(
    value,
    defaultValue ?? min,
    onValueChange,
  )
  const [heldTurn, setHeldTurn] = useState<number | null>(null)
  const drag = useRef<KnobDrag | null>(null)

  const scale = { min, max, step, sweep }
  const side = SIDES[size]
  const isHeld = heldTurn != null

  const turn = useSprungNumber({ target: readTargetTurn(), isHeld })
  const swell = useSprungNumber({ target: readTargetSwell(), isHeld })
  const words = writeValue()

  function readTargetTurn() {
    if (heldTurn == null) {
      return readTurnOfValue(shownValue, scale)
    }

    return feelTurn(heldTurn, scale)
  }

  function readTargetSwell() {
    if (isHeld) {
      return 1
    }

    return RESTING_SWELL
  }

  function writeValue() {
    if (format != null) {
      return format(shownValue)
    }

    return shownValue.toFixed(countDecimals(scale))
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    const text = joinSpokenWords(words, unit)

    if (Platform.OS == 'web') {
      return {
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': shownValue,
        'aria-valuetext': text,
      }
    }

    return { 'aria-valuetext': text }
  }

  function changeValue(nextValue: number) {
    if (disabled || nextValue == shownValue) {
      return
    }

    vibrate('tick')
    setShownValue(nextValue)
  }

  function canTakeTouch() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const across = locationX - side / 2
    const down = locationY - side / 2
    const fingerAngle = readFingerAngle(across, down)
    const isOnKnob = Math.hypot(across, down) <= (side * KNOB_SHARE) / 2

    let startTurn = readTurnOfValue(shownValue, scale)

    // A press on the ring brings the knob there. A press on the knob holds it.
    if (isOnKnob == false) {
      startTurn = readTurnAtAngle(fingerAngle, sweep)
    }

    drag.current = {
      centerX: pageX - across,
      centerY: pageY - down,
      fingerAngle,
      turn: startTurn,
    }

    turnKnob(startTurn)

    return KEEP_FINGER
  }

  function followDrag(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const across = event.nativeEvent.pageX - drag.current.centerX
    const down = event.nativeEvent.pageY - drag.current.centerY
    const fingerAngle = readFingerAngle(across, down)
    const change = readAngleChange(drag.current.fingerAngle, fingerAngle)

    drag.current.fingerAngle = fingerAngle

    // Close to the middle the smallest move is half a turn.
    if (Math.hypot(across, down) < STILL_RADIUS) {
      return
    }

    drag.current.turn = keepNearScale(drag.current.turn + change, sweep)
    turnKnob(drag.current.turn)
  }

  function turnKnob(nextTurn: number) {
    setHeldTurn(nextTurn)
    changeValue(readValueAtTurn(nextTurn, scale))
  }

  function letGo() {
    drag.current = null
    setHeldTurn(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextValue = readValueAfterKey({
      key: event.nativeEvent.key,
      value: shownValue,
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
        changeValue(keepOnStep(shownValue + step, scale))
        return

      case 'decrement':
        changeValue(keepOnStep(shownValue - step, scale))
    }
  }

  const roundShape = { width: side, height: side, borderRadius: side / 2 }
  const knobSide = side * KNOB_SHARE
  const knobShape = {
    width: knobSide,
    height: knobSide,
    borderRadius: knobSide / 2,
  }
  const middleShape = { width: side * FACE_SHARE }
  const numberShape = {
    fontSize: side * NUMBER_SHARE,
    lineHeight: side * NUMBER_SHARE * 1.1,
  }
  const unitShape = {
    fontSize: side * UNIT_SHARE,
    lineHeight: side * UNIT_SHARE * 1.3,
  }

  return (
    <View style={[styles.outside, style]}>
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        aria-disabled={disabled}
        {...describeForScreenReader()}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onResponderGrant={startDrag}
        onResponderMove={followDrag}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canTakeTouch}
        style={[styles.dial, roundShape, disabled && styles.disabled]}
        tabIndex={pickTabIndex(disabled)}
      >
        <View style={styles.layer}>
          <View style={[styles.knobShadow, knobShape]} />
        </View>

        <View style={styles.layer}>
          <DialDrawing scale={scale} side={side} swell={swell} turn={turn} />
        </View>

        <View style={styles.layer}>
          <View style={[styles.middle, middleShape]}>
            <View style={styles.amount}>
              <MovingNumber
                allowFontScaling={false}
                effect={numberEffect}
                style={[styles.number, numberShape]}
              >
                {words}
              </MovingNumber>
              {unit != '' && (
                <Text
                  allowFontScaling={false}
                  style={[styles.unit, unitShape, isSign(unit) && styles.sign]}
                >
                  {unit}
                </Text>
              )}
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={2}
              style={styles.label}
            >
              {label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

const SIDES = { sm: 160, md: 216, lg: 280 }
const NUMBER_SHARE = 0.2
const UNIT_SHARE = 0.08
const STILL_RADIUS = 12
const RESTING_SWELL = 0.6

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

// A sign such as ° stays on the number, a word such as min stands apart.
function joinSpokenWords(words: string, unit: string): string {
  if (isSign(unit)) {
    return `${words}${unit}`
  }

  return `${words} ${unit}`.trim()
}

function isSign(unit: string): boolean {
  return unit.length == 1
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignItems: 'center',
    },
    dial: {
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    // Only the dial itself takes touches, so a finger is measured from its edge.
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    knobShadow: {
      boxShadow: design.panelShadow,
    },
    middle: {
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    number: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -1,
      textAlign: 'center',
    },
    amount: {
      flexDirection: 'row',
      gap: 3,
    },
    unit: {
      paddingTop: 3,
      color: design.mutedForeground,
      fontWeight: '500',
    },
    // A sign hangs beside the number, so the number itself stays in the middle.
    // Signs such as ° and % stand on the right in right-to-left languages too.
    sign: {
      position: 'absolute',
      left: '100%',
      marginLeft: 2,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
