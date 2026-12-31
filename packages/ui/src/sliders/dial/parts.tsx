// How a dial works. How it looks is in dial.tsx and dial-drawing.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { KEEP_FINGER } from '../../device/keep-finger'
import { useOwnValue } from '../../hooks/use-own-value'
import { useSprungNumber } from '../../hooks/use-sprung-number'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { DialDrawing, FACE_SHARE, KNOB_SHARE } from './drawing'
import {
  countDecimals,
  type DialScale,
  feelTurn,
  keepNearScale,
  keepOnStep,
  readAngleChange,
  readFingerAngle,
  readTurnAtAngle,
  readTurnOfValue,
  readValueAfterKey,
  readValueAtTurn,
} from './turn'

export type DialSize = 'sm' | 'md' | 'lg'

export interface DialProps {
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

interface DialRootProps extends DialProps {
  // How wide the dial is in each size.
  sides: Record<DialSize, number>
  frameStyle: StyleProp<ViewStyle>
  dialStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface DialNumberProps {
  // The height of the letters, as a share of the dial's width.
  share: number
  style: StyleProp<TextStyle>
}

interface DialUnitProps extends DialNumberProps {
  // Added when the unit is one sign, such as °.
  signStyle: StyleProp<TextStyle>
}

interface DialState {
  scale: DialScale
  side: number
  turn: number
  swell: number
  words: string
  unit: string
  numberEffect: NumberEffect | undefined
}

interface KnobDrag {
  centerX: number
  centerY: number
  fingerAngle: number
  turn: number
}

const SharedDial = createContext<DialState>({
  scale: { min: 0, max: 100, step: 1, sweep: 270 },
  side: 0,
  turn: 0,
  swell: 0,
  words: '',
  unit: '',
  numberEffect: undefined,
})

export function DialRoot({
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
  sides,
  frameStyle,
  dialStyle,
  disabledStyle,
  children,
}: DialRootProps) {
  const vibrate = useVibration()
  const [shownValue, setShownValue] = useOwnValue(
    value,
    defaultValue ?? min,
    onValueChange,
  )
  const [heldTurn, setHeldTurn] = useState<number | null>(null)
  const drag = useRef<KnobDrag | null>(null)

  const scale = { min, max, step, sweep }
  const side = sides[size]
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
  const dial = { scale, side, turn, swell, words, unit, numberEffect }

  return (
    <View style={[frameStyle, style]}>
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
        style={[dialStyle, roundShape, disabled && disabledStyle]}
        tabIndex={pickTabIndex(disabled)}
      >
        <SharedDial.Provider value={dial}>{children}</SharedDial.Provider>
      </View>
    </View>
  )
}

export function DialKnobShadow({ style }: { style: StyleProp<ViewStyle> }) {
  const { side } = useContext(SharedDial)
  const knobSide = side * KNOB_SHARE
  const knobShape = {
    width: knobSide,
    height: knobSide,
    borderRadius: knobSide / 2,
  }

  return (
    <View style={styles.layer}>
      <View style={[style, knobShape]} />
    </View>
  )
}

export function DialFace() {
  const { scale, side, swell, turn } = useContext(SharedDial)

  return (
    <View style={styles.layer}>
      <DialDrawing scale={scale} side={side} swell={swell} turn={turn} />
    </View>
  )
}

export function DialMiddle({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { side } = useContext(SharedDial)

  return (
    <View style={styles.layer}>
      <View style={[style, { width: side * FACE_SHARE }]}>{children}</View>
    </View>
  )
}

export function DialNumber({ share, style }: DialNumberProps) {
  const { side, words, numberEffect } = useContext(SharedDial)
  const numberShape = {
    fontSize: side * share,
    lineHeight: side * share * 1.1,
  }

  return (
    <MovingNumber
      allowFontScaling={false}
      effect={numberEffect}
      style={[style, numberShape]}
    >
      {words}
    </MovingNumber>
  )
}

export function DialUnit({ share, style, signStyle }: DialUnitProps) {
  const { side, unit } = useContext(SharedDial)

  if (unit == '') {
    return null
  }

  const unitShape = {
    fontSize: side * share,
    lineHeight: side * share * 1.3,
  }

  return (
    <Text
      allowFontScaling={false}
      style={[style, unitShape, isSign(unit) && signStyle]}
    >
      {unit}
    </Text>
  )
}

const STILL_RADIUS = 12
const RESTING_SWELL = 0.6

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

const styles = StyleSheet.create({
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
})
