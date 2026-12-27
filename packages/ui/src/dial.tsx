import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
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
import { MovingNumber, type NumberEffect } from './moving-number'
import { Text } from './text'
import { useReducedMotion } from './use-reduced-motion'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that turns the knob does not scroll the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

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

interface SprungNumber {
  target: number
  isHeld: boolean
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
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const [ownValue, setOwnValue] = useState(defaultValue ?? min)
  const [heldTurn, setHeldTurn] = useState<number | null>(null)
  const drag = useRef<KnobDrag | null>(null)

  const scale = { min, max, step, sweep }
  const side = SIDES[size]
  const shownValue = value ?? ownValue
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
      return { min, max, now: shownValue, text }
    }

    return { text }
  }

  function changeValue(nextValue: number) {
    if (disabled || nextValue == shownValue) {
      return
    }

    vibrate('tick')
    setOwnValue(nextValue)
    onValueChange?.(nextValue)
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
    <View style={[looks.outside, style]}>
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityState={{ disabled }}
        accessibilityValue={describeForScreenReader()}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onResponderGrant={startDrag}
        onResponderMove={followDrag}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canTakeTouch}
        style={[looks.dial, roundShape, disabled && looks.disabled]}
        tabIndex={pickTabIndex(disabled)}
      >
        <View style={looks.layer}>
          <View style={[looks.knobShadow, knobShape]} />
        </View>

        <View style={looks.layer}>
          <DialDrawing scale={scale} side={side} swell={swell} turn={turn} />
        </View>

        <View style={looks.layer}>
          <View style={[looks.middle, middleShape]}>
            <View style={looks.amount}>
              <MovingNumber
                allowFontScaling={false}
                effect={numberEffect}
                style={[looks.number, numberShape]}
              >
                {words}
              </MovingNumber>
              {unit != '' && (
                <Text
                  allowFontScaling={false}
                  style={[looks.unit, unitShape, isSign(unit) && looks.sign]}
                >
                  {unit}
                </Text>
              )}
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={2}
              style={looks.label}
            >
              {label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

// The drawing needs the number itself, so the movement is read on every frame.
function useSprungNumber({ target, isHeld }: SprungNumber): number {
  const isMotionReduced = useReducedMotion()
  const [shownNumber, setShownNumber] = useState(target)
  const [movingNumber] = useState(function createMovingNumber() {
    return new Animated.Value(target)
  })

  useEffect(
    function followMovement() {
      const listener = movingNumber.addListener(function showNumber(moved) {
        setShownNumber(moved.value)
      })

      return function stopFollowing() {
        movingNumber.removeListener(listener)
      }
    },
    [movingNumber],
  )

  useEffect(
    function moveToTarget() {
      if (isMotionReduced) {
        movingNumber.setValue(target)
        return
      }

      const movement = Animated.spring(movingNumber, {
        ...pickSpring(isHeld),
        toValue: target,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 0.01,
        useNativeDriver: false,
      })

      movement.start()
    },
    [isHeld, isMotionReduced, movingNumber, target],
  )

  return shownNumber
}

const SIDES = { sm: 160, md: 216, lg: 280 }
const NUMBER_SHARE = 0.2
const UNIT_SHARE = 0.08
const STILL_RADIUS = 12
const RESTING_SWELL = 0.6

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function pickSpring(isHeld: boolean) {
  if (isHeld) {
    return { stiffness: 1400, damping: 72, mass: 1 }
  }

  return { stiffness: 260, damping: 24, mass: 1 }
}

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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignItems: 'center',
    },
    dial: {
      cursor: 'pointer',
      touchAction: 'none',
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

  return looks
}

prepareLooks(describeLooks)
