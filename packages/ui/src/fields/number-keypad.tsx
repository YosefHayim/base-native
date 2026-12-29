import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  I18nManager,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface NumberKeypadWords {
  keypad: string
  decimalSign: string
  delete: string
  deleteEverything: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    numberKeypad: NumberKeypadWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  keypad: 'Number keypad',
  decimalSign: 'Decimal sign',
  delete: 'Delete',
  deleteEverything: 'Delete everything',
}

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

interface NumberKeypadProps {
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
  decimalLabel?: string
  deleteLabel?: string
  clearLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface KeypadKeyProps {
  label: string
  size: KeypadSize
  isDigit?: boolean
  disabled: boolean
  onPress: () => void
  onHold?: () => void
  holdLabel?: string
  children: ReactNode
}

interface KeyFaceProps {
  pressed: boolean
}

export function NumberKeypad({
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  kind = 'amount',
  maxLength,
  decimalSign = '.',
  extraKey,
  size = 'md',
  disabled = false,
  label,
  decimalLabel,
  deleteLabel,
  clearLabel,
  style,
  entrance,
}: NumberKeypadProps) {
  const words = useWords('numberKeypad', englishWords, {
    keypad: label,
    decimalSign: decimalLabel,
    delete: deleteLabel,
    deleteEverything: clearLabel,
  })
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const keypadRef = useRef<ComponentRef<typeof View>>(null)
  const [storedValue, setStoredValue] = useState(defaultValue)

  const shownValue = value ?? storedValue
  const hasDecimals = kind == 'amount' && extraKey == null
  const rowLooks = [looks.row, isRightToLeft && looks.rowKeptLeftToRight]
  const digitLooks = [looks.digit, pickDigitSize(size, looks)]

  function changeValue(nextValue: string) {
    setStoredValue(nextValue)
    onValueChange?.(nextValue)
  }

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

  function pressDelete() {
    pressKey('Backspace')
  }

  function clearValue() {
    changeValue('')
  }

  function typeOnRealKeyboard(event: KeyDownEvent) {
    const { key, altKey, ctrlKey, metaKey } = event.nativeEvent

    if (disabled || altKey || ctrlKey || metaKey) {
      return
    }

    if (KEYBOARD_KEYS.includes(key) == false) {
      return
    }

    pressKey(key)

    // Enter must not press the last key again, so the focus moves off that key.
    if (Platform.OS == 'web') {
      keypadRef.current?.focus()
    }
  }

  function showDigit(digit: string) {
    function pressDigit() {
      pressKey(digit)
    }

    return (
      <KeypadKey
        disabled={disabled}
        isDigit={true}
        key={digit}
        label={digit}
        onPress={pressDigit}
        size={size}
      >
        <Text style={digitLooks}>{digit}</Text>
      </KeypadKey>
    )
  }

  function showBottomStartKey() {
    if (extraKey != null) {
      return (
        <KeypadKey
          disabled={disabled}
          label={extraKey.label}
          onPress={extraKey.onPress}
          size={size}
        >
          {extraKey.icon ?? (
            <Text numberOfLines={1} style={looks.extraLabel}>
              {extraKey.label}
            </Text>
          )}
        </KeypadKey>
      )
    }

    if (hasDecimals == false) {
      return <View style={looks.emptyPlace} />
    }

    function pressDecimalSign() {
      pressKey('.')
    }

    return (
      <KeypadKey
        disabled={disabled}
        label={words.decimalSign}
        onPress={pressDecimalSign}
        size={size}
      >
        <Text style={digitLooks}>{decimalSign}</Text>
      </KeypadKey>
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        accessibilityLabel={words.keypad}
        onKeyDown={typeOnRealKeyboard}
        ref={keypadRef}
        role="group"
        style={[looks.keypad, disabled && looks.disabled]}
        tabIndex={-1}
      >
        <View style={rowLooks}>{['1', '2', '3'].map(showDigit)}</View>
        <View style={rowLooks}>{['4', '5', '6'].map(showDigit)}</View>
        <View style={rowLooks}>{['7', '8', '9'].map(showDigit)}</View>

        <View style={rowLooks}>
          {showBottomStartKey()}
          {showDigit('0')}

          <KeypadKey
            disabled={disabled}
            holdLabel={words.deleteEverything}
            label={words.delete}
            onHold={clearValue}
            onPress={pressDelete}
            size={size}
          >
            <DeleteMark />
          </KeypadKey>
        </View>
      </View>
    </Entrance>
  )
}

function KeypadKey({
  label,
  size,
  isDigit = false,
  disabled,
  onPress,
  onHold,
  holdLabel,
  children,
}: KeypadKeyProps) {
  const looks = useLooks(describeLooks)

  function pickKeyLooks({ pressed }: KeyFaceProps) {
    return [
      looks.key,
      pickKeySize(size, looks),
      isDigit && looks.digitPlate,
      pressed && looks.pressedKey,
      pressed && isDigit && looks.pressedDigitPlate,
    ]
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
      accessibilityState={{ disabled }}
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

function DeleteMark() {
  const design = useDesign()

  return (
    <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
      <Path
        d="M9 5.5h9.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9L3 12Z"
        stroke={design.foreground}
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M11.5 9.5l5 5M16.5 9.5l-5 5"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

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
    outside: {
      width: '100%',
    },
    keypad: {
      gap: design.actionGap,
      borderRadius: design.radiusLarge,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    row: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    // Number keys run 1 2 3 from the left in every language.
    rowKeptLeftToRight: {
      flexDirection: 'row-reverse',
    },
    key: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    emptyPlace: {
      flex: 1,
    },
    keySmall: {
      height: design.controlHeightLarge + 4,
    },
    keyMedium: {
      height: design.controlHeightLarge + 16,
    },
    keyLarge: {
      height: design.controlHeightLarge + 28,
    },
    digitPlate: {
      backgroundColor: design.secondary,
    },
    pressedKey: {
      backgroundColor: design.accent,
      transform: [{ scale: 0.97 }],
    },
    pressedDigitPlate: {
      backgroundColor: design.secondaryPressed,
    },
    digit: {
      color: design.foreground,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    digitSmall: {
      fontSize: design.titleSize,
    },
    digitMedium: {
      fontSize: design.titleSize + 5,
    },
    digitLarge: {
      fontSize: design.titleSize + 10,
    },
    extraLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickKeySize(size: KeypadSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.keySmall

    case 'md':
      return looks.keyMedium

    case 'lg':
      return looks.keyLarge
  }
}

function pickDigitSize(size: KeypadSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.digitSmall

    case 'md':
      return looks.digitMedium

    case 'lg':
      return looks.digitLarge
  }
}

prepareLooks(describeLooks)
