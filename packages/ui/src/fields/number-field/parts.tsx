// How a number field works. How it looks is in number-field.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react'
import {
  type KeyboardTypeOptions,
  Platform,
  Pressable,
  type StyleProp,
  type TextInputChangeEvent,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Text, TextInput } from '../words-and-labels/text'
import {
  describeField,
  readTypedCaret,
  TypedFieldFrame,
  type TypedFieldProps,
  useNumberAlign,
  useTypedCaret,
} from './number-field-frame'
import {
  countDecimals,
  formatNumber,
  keepInLimits,
  readNumber,
  readNumberSigns,
  stepNumber,
  typeNumber,
} from './number-field-rules'
import {
  englishNumberFieldWords,
  type NumberFieldWords,
} from './number-field-words'

type StepDirection = 'up' | 'down'

export interface NumberFieldProps extends TypedFieldProps {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  decimals?: number
  unit?: string
  locale?: string
  words?: SomeWords<NumberFieldWords>
}

interface NumberBoxProps {
  settings: NumberFieldProps
  children: ReactNode
}

interface NumberUnitProps {
  style: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
}

interface NumberStepProps {
  direction: StepDirection
  slotStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  atLimitStyle: StyleProp<ViewStyle>
  // The sign on the button.
  children: ReactNode
}

type NumberState = ReturnType<typeof useNumberState>

const HOLD_MILLISECONDS = 400
const REPEAT_MILLISECONDS = 70
const BIG_STEP_COUNT = 10

const SharedNumber = createContext<NumberState | null>(null)

export function NumberBox({ settings, children }: NumberBoxProps) {
  const number = useNumberState(settings)

  return (
    <TypedFieldFrame
      description={number.note}
      entrance={settings.entrance}
      error={settings.error}
      isDisabled={number.disabled}
      isFocused={number.isFocused}
      label={settings.label}
      noteId={number.noteId}
      style={settings.style}
    >
      <SharedNumber value={number}>{children}</SharedNumber>
    </TypedFieldFrame>
  )
}

export function NumberInput({ style }: { style: StyleProp<TextStyle> }) {
  const number = useNumber()
  const { settings, min, max, decimals, shownValue } = number
  const design = useDesign()
  const numberAlign = useNumberAlign()

  return (
    <TextInput
      accessibilityLabel={settings.label}
      aria-disabled={number.disabled}
      editable={number.disabled == false}
      inputMode={pickInputMode(min, decimals)}
      keyboardType={pickKeyboard(min, decimals)}
      placeholder={settings.placeholder}
      placeholderTextColor={design.mutedForeground}
      returnKeyType="done"
      selection={number.caretPlace}
      style={style}
      textAlign={numberAlign}
      underlineColorAndroid={design.transparent}
      value={number.shownText}
      onBlur={number.finishTyping}
      onChange={number.handleType}
      onFocus={number.startTyping}
      onKeyPress={number.handleKeyPress}
      onSelectionChange={number.letCaretGo}
      {...describeField({
        description: number.note,
        error: settings.error,
        noteId: number.noteId,
      })}
      {...describeSpinner(shownValue, min, max)}
    />
  )
}

export function NumberUnit({ style, wordsStyle }: NumberUnitProps) {
  const { settings } = useNumber()

  if (settings.unit == null) {
    return null
  }

  return (
    <View style={style}>
      <Text style={wordsStyle}>{settings.unit}</Text>
    </View>
  )
}

export function NumberStep({
  direction,
  slotStyle,
  style,
  pressedStyle,
  atLimitStyle,
  children,
}: NumberStepProps) {
  const number = useNumber()
  const { words, disabled } = number
  let isAtLimit = number.isAtLowest
  let label = words.decrease

  if (direction == 'up') {
    isAtLimit = number.isAtHighest
    label = words.increase
  }

  const isBlocked = disabled || isAtLimit

  function step() {
    number.takeStep(direction)
  }

  function startHolding() {
    number.setHeldDirection(direction)
  }

  function stopHolding() {
    number.setHeldDirection(null)
  }

  function pickPlate({ pressed }: { pressed: boolean }) {
    return [style, pressed && isBlocked == false && pressedStyle]
  }

  // Keeps the caret in the field, and the keyboard open, while this is pressed.
  function keepCaret(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  return (
    <View onPointerDown={keepCaret} style={slotStyle}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-disabled={isBlocked}
        delayLongPress={HOLD_MILLISECONDS}
        // With false, React Native would say that a button at its limit works.
        disabled={disabled || undefined}
        style={pickPlate}
        onLongPress={startHolding}
        onPress={step}
        onPressOut={stopHolding}
      >
        <View style={isAtLimit && atLimitStyle}>{children}</View>
      </Pressable>
    </View>
  )
}

function useNumber(): NumberState {
  const number = useContext(SharedNumber)

  if (number == null) {
    throw new Error('Number field parts must sit inside NumberBox')
  }

  return number
}

function useNumberState(settings: NumberFieldProps) {
  const {
    value,
    defaultValue = null,
    onValueChange,
    min = 0,
    max,
    step = 1,
    decimals = countDecimals(step),
    description,
    disabled = false,
  } = settings
  const words = useWords('numberField', englishNumberFieldWords, settings.words)
  const locale = useLocale(settings.locale)
  const noteId = useId()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()

  const [shownValue, setShownValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [draft, setDraft] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [passedLimit, setPassedLimit] = useState<'min' | 'max' | null>(null)
  const [heldDirection, setHeldDirection] = useState<StepDirection | null>(null)

  const signs = useMemo(
    function readSigns() {
      return readNumberSigns(locale)
    },
    [locale],
  )

  const limits = { min, max }
  const shownText = pickShownText()

  function pickShownText() {
    if (draft != null && readAllowedNumber(draft) == shownValue) {
      return draft
    }

    return formatNumber(shownValue, signs, decimals)
  }

  function readAllowedNumber(text: string) {
    const typedNumber = readNumber(text, signs)

    if (typedNumber == null) {
      return null
    }

    return keepInLimits(typedNumber, limits)
  }

  function changeValue(nextValue: number | null) {
    if (nextValue == shownValue) {
      return
    }

    setShownValue(nextValue)
  }

  function handleType(event: TextInputChangeEvent) {
    const typed = typeNumber(
      {
        text: event.nativeEvent.text,
        caret: readTypedCaret(event),
        previousText: shownText,
      },
      {
        signs,
        decimals,
        allowsNegative: min < 0,
        deviceDecimal: readNumberSigns(undefined).decimal,
      },
    )

    setDraft(typed.text)
    setPassedLimit(findPassedMax(typed.text))
    placeCaret(typed.caret)
    changeValue(readAllowedNumber(typed.text))
  }

  // Too low is only said at the end: 1 can be the start of 15.
  function findPassedMax(text: string) {
    const typedNumber = readNumber(text, signs)

    if (typedNumber != null && max != null && typedNumber > max) {
      return 'max'
    }

    return null
  }

  function startTyping() {
    setIsFocused(true)
  }

  function finishTyping() {
    const typedNumber = readNumber(shownText, signs)

    setIsFocused(false)
    setDraft(null)

    if (typedNumber != null && typedNumber < min) {
      setPassedLimit('min')
    }
  }

  function takeStep(direction: StepDirection, stepCount = 1) {
    if (disabled) {
      return
    }

    let nextValue = shownValue
    let stepsLeft = stepCount

    while (stepsLeft > 0) {
      nextValue = stepNumber({ value: nextValue, direction, step, ...limits })
      stepsLeft -= 1
    }

    setDraft(null)
    setPassedLimit(null)
    changeValue(nextValue)
  }

  // Every new value starts the wait for the next one, so it stops at a limit.
  useEffect(function repeatWhileHeld() {
    if (heldDirection == null) {
      return
    }

    const nextRepeat = setTimeout(takeStep, REPEAT_MILLISECONDS, heldDirection)

    return function stopRepeating() {
      clearTimeout(nextRepeat)
    }
  })

  function handleKeyPress(event: TextInputKeyPressEvent) {
    const isShiftHeld =
      'shiftKey' in event.nativeEvent && event.nativeEvent.shiftKey == true
    let stepCount = 1

    if (isShiftHeld || event.nativeEvent.key.startsWith('Page')) {
      stepCount = BIG_STEP_COUNT
    }

    switch (event.nativeEvent.key) {
      case 'ArrowUp':
      case 'PageUp':
        event.preventDefault()
        takeStep('up', stepCount)
        return

      case 'ArrowDown':
      case 'PageDown':
        event.preventDefault()
        takeStep('down', stepCount)
        return
    }
  }

  function pickNote() {
    if (passedLimit == 'max' && max != null) {
      return words.highest(formatNumber(max, signs, decimals))
    }

    if (passedLimit == 'min') {
      return words.lowest(formatNumber(min, signs, decimals))
    }

    return description
  }

  return {
    settings,
    words,
    min,
    max,
    decimals,
    disabled,
    noteId,
    shownValue,
    shownText,
    note: pickNote(),
    isFocused,
    isAtLowest: shownValue != null && shownValue <= min,
    isAtHighest: shownValue != null && max != null && shownValue >= max,
    caretPlace,
    letCaretGo,
    handleType,
    startTyping,
    finishTyping,
    handleKeyPress,
    takeStep,
    setHeldDirection,
  }
}

// Only this keyboard of the iPhone has a minus.
function pickKeyboard(min: number, decimals: number): KeyboardTypeOptions {
  if (min < 0) {
    return Platform.select({
      ios: 'numbers-and-punctuation',
      default: 'numeric',
    })
  }

  if (decimals > 0) {
    return 'decimal-pad'
  }

  return 'number-pad'
}

function pickInputMode(min: number, decimals: number) {
  if (Platform.OS != 'web') {
    return undefined
  }

  if (min < 0) {
    return 'text'
  }

  if (decimals > 0) {
    return 'decimal'
  }

  return 'numeric'
}

// On a phone this role would hide the text from the screen reader.
function describeSpinner(
  value: number | null,
  min: number,
  max: number | undefined,
) {
  if (Platform.OS != 'web') {
    return {}
  }

  const spinner = { role: 'spinbutton' as const, 'aria-valuemin': min }

  if (value == null) {
    return spinner
  }

  if (max == null) {
    return { ...spinner, 'aria-valuenow': value }
  }

  return { ...spinner, 'aria-valuenow': value, 'aria-valuemax': max }
}
