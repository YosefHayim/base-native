// How a number keypad works. How it looks is in number-keypad.tsx.
import {
  type ComponentRef,
  createContext,
  type ReactNode,
  useContext,
  useRef,
} from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import type { SomeWords } from '../../design/language'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { englishNumberKeypadWords, type NumberKeypadWords } from './words'

export type KeypadKind = 'amount' | 'code'
export type KeypadSize = 'sm' | 'md' | 'lg'

export interface KeypadExtraKey {
  label: string
  icon?: ReactNode
  onPress: () => void
}

export interface KeypadRules {
  kind: KeypadKind
  hasDecimals: boolean
  maxLength?: number | undefined
}

export interface NumberKeypadProps {
  value?: string
  defaultValue?: string
  onValueChange?: (nextValue: string) => void
  onComplete?: (code: string) => void
  kind?: KeypadKind
  maxLength?: number
  decimalSign?: string
  extraKey?: KeypadExtraKey
  size?: KeypadSize
  disabled?: boolean
  label?: string
  words?: SomeWords<NumberKeypadWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface KeypadBoxProps {
  settings: NumberKeypadProps
  frameStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface KeypadRowProps {
  style: StyleProp<ViewStyle>
  // Number keys run 1 2 3 from the left in every language.
  mirroredStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export interface KeyLooks {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

interface DigitKeyProps extends KeyLooks {
  digit: string
  wordsStyle: StyleProp<TextStyle>
}

interface BottomStartKeyProps extends KeyLooks {
  signStyle: StyleProp<TextStyle>
  wordsStyle: StyleProp<TextStyle>
  emptyStyle: StyleProp<ViewStyle>
}

interface DeleteKeyProps extends KeyLooks {
  markColor: string
}

interface KeypadKeyProps extends KeyLooks {
  label: string
  onPress: () => void
  onHold?: () => void
  holdLabel?: string
  children: ReactNode
}

type KeypadState = ReturnType<typeof useKeypadState>

const KEYBOARD_KEYS: readonly string[] = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '.',
  ',',
  'Backspace',
]

const MOST_DECIMALS = 2

const SharedKeypad = createContext<KeypadState | null>(null)

export function KeypadBox({
  settings,
  frameStyle,
  style,
  children,
}: KeypadBoxProps) {
  const keypad = useKeypadState(settings)
  const keypadRef = useRef<ComponentRef<typeof View>>(null)

  function typeOnRealKeyboard(event: KeyDownEvent) {
    const { key, altKey, ctrlKey, metaKey } = event.nativeEvent

    if (settings.disabled || altKey || ctrlKey || metaKey) {
      return
    }

    if (KEYBOARD_KEYS.includes(key) == false) {
      return
    }

    keypad.pressKey(key)

    // Enter must not press the last key again, so the focus moves off that key.
    if (Platform.OS == 'web') {
      keypadRef.current?.focus()
    }
  }

  return (
    <Entrance preset={settings.entrance} style={frameStyle}>
      <View
        accessibilityLabel={keypad.words.keypad}
        onKeyDown={typeOnRealKeyboard}
        ref={keypadRef}
        role="group"
        style={style}
        tabIndex={-1}
      >
        <SharedKeypad value={keypad}>{children}</SharedKeypad>
      </View>
    </Entrance>
  )
}

export function KeypadRow({ style, mirroredStyle, children }: KeypadRowProps) {
  const isRightToLeft = useRightToLeft()

  return <View style={[style, isRightToLeft && mirroredStyle]}>{children}</View>
}

export function DigitKey({ digit, wordsStyle, ...looks }: DigitKeyProps) {
  const { pressKey } = useKeypad()

  function pressDigit() {
    pressKey(digit)
  }

  return (
    <KeypadKey {...looks} label={digit} onPress={pressDigit}>
      <Text style={wordsStyle}>{digit}</Text>
    </KeypadKey>
  )
}

// Your own key, the decimal sign, or an empty place.
export function BottomStartKey({
  signStyle,
  wordsStyle,
  emptyStyle,
  ...looks
}: BottomStartKeyProps) {
  const { settings, words, hasDecimals, pressKey } = useKeypad()
  const { extraKey, decimalSign = '.' } = settings

  if (extraKey != null) {
    return (
      <KeypadKey {...looks} label={extraKey.label} onPress={extraKey.onPress}>
        {extraKey.icon ?? (
          <Text numberOfLines={1} style={wordsStyle}>
            {extraKey.label}
          </Text>
        )}
      </KeypadKey>
    )
  }

  if (hasDecimals == false) {
    return <View style={emptyStyle} />
  }

  function pressDecimalSign() {
    pressKey('.')
  }

  return (
    <KeypadKey {...looks} label={words.decimalSign} onPress={pressDecimalSign}>
      <Text style={signStyle}>{decimalSign}</Text>
    </KeypadKey>
  )
}

export function DeleteKey({ markColor, ...looks }: DeleteKeyProps) {
  const { words, pressKey, clearValue } = useKeypad()

  function pressDelete() {
    pressKey('Backspace')
  }

  return (
    <KeypadKey
      {...looks}
      holdLabel={words.deleteEverything}
      label={words.delete}
      onHold={clearValue}
      onPress={pressDelete}
    >
      <DeleteMark color={markColor} />
    </KeypadKey>
  )
}

export function typeOnKeypad(
  value: string,
  key: string,
  rules: KeypadRules,
): string {
  switch (key) {
    case 'Backspace':
      return value.slice(0, -1)

    case '.':
    case ',':
      return addDecimalSign(value, rules.hasDecimals)

    default:
      return addDigit(value, key, rules)
  }
}

function KeypadKey({
  label,
  style,
  pressedStyle,
  onPress,
  onHold,
  holdLabel,
  children,
}: KeypadKeyProps) {
  const { settings } = useKeypad()
  const disabled = settings.disabled == true

  function pickKeyLooks({ pressed }: { pressed: boolean }) {
    return [style, pressed && pressedStyle]
  }

  function runScreenReaderAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'longpress') {
      onHold?.()
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityActions={listKeyActions(holdLabel)}
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onAccessibilityAction={runScreenReaderAction}
      onLongPress={onHold}
      onPress={onPress}
      style={pickKeyLooks}
    >
      {children}
    </Pressable>
  )
}

function DeleteMark({ color }: { color: string }) {
  return (
    <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
      <Path
        d="M9 5.5h9.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9L3 12Z"
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M11.5 9.5l5 5M16.5 9.5l-5 5"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

function useKeypad(): KeypadState {
  const keypad = useContext(SharedKeypad)

  if (keypad == null) {
    throw new Error('Keypad keys must sit inside KeypadBox')
  }

  return keypad
}

function useKeypadState(settings: NumberKeypadProps) {
  const {
    value,
    defaultValue = '',
    onValueChange,
    onComplete,
    kind = 'amount',
    maxLength,
    extraKey,
    label,
  } = settings
  const words = useWords('numberKeypad', englishNumberKeypadWords, {
    ...settings.words,
    keypad: label ?? settings.words?.keypad,
  })
  const [shownValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const hasDecimals = kind == 'amount' && extraKey == null

  function pressKey(key: string) {
    const nextValue = typeOnKeypad(shownValue, key, {
      kind,
      hasDecimals,
      maxLength,
    })

    if (nextValue == shownValue) {
      return
    }

    changeValue(nextValue)

    if (kind == 'code' && nextValue.length == maxLength) {
      onComplete?.(nextValue)
    }
  }

  function clearValue() {
    changeValue('')
  }

  return { settings, words, hasDecimals, pressKey, clearValue }
}

function addDecimalSign(value: string, hasDecimals: boolean): string {
  if (hasDecimals == false || value.includes('.')) {
    return value
  }

  if (value == '') {
    return '0.'
  }

  return `${value}.`
}

function addDigit(value: string, digit: string, rules: KeypadRules): string {
  const decimals = value.split('.')[1]

  if (decimals != null) {
    if (decimals.length >= MOST_DECIMALS) {
      return value
    }

    return value + digit
  }

  if (rules.kind == 'amount' && value == '0') {
    return digit
  }

  if (rules.maxLength != null && value.length >= rules.maxLength) {
    return value
  }

  return value + digit
}

function listKeyActions(holdLabel: string | undefined) {
  if (holdLabel == null) {
    return []
  }

  return [{ name: 'longpress', label: holdLabel }]
}
