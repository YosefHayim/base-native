import { useEffect, useId, useMemo, useState } from 'react'
import {
  type KeyboardTypeOptions,
  Platform,
  Pressable,
  StyleSheet,
  type TextInputChangeEvent,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text, TextInput } from '../design/text'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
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

interface NumberFieldWords {
  lowest: (amount: string) => string
  highest: (amount: string) => string
  decrease: string
  increase: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    numberField: NumberFieldWords
  }
}

const englishWords = {
  lowest: function writeLowest(amount: string) {
    return `Lowest: ${amount}`
  },
  highest: function writeHighest(amount: string) {
    return `Highest: ${amount}`
  },
  // Only heard, with a screen reader.
  decrease: 'Decrease',
  increase: 'Increase',
}

type StepDirection = 'up' | 'down'

interface NumberFieldProps extends TypedFieldProps {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  decimals?: number
  unit?: string
  locale?: string
  decreaseLabel?: string
  increaseLabel?: string
  minLabel?: string
  maxLabel?: string
}

interface StepButtonProps {
  direction: StepDirection
  label: string
  isAtLimit: boolean
  isDisabled: boolean
  onStep: (direction: StepDirection) => void
  onHold: (direction: StepDirection | null) => void
}

const HOLD_MILLISECONDS = 400
const REPEAT_MILLISECONDS = 70
const BIG_STEP_COUNT = 10

export function NumberField({
  label,
  value,
  defaultValue = null,
  onValueChange,
  min = 0,
  max,
  step = 1,
  decimals = countDecimals(step),
  unit,
  locale: ownLocale,
  placeholder,
  description,
  error,
  disabled = false,
  decreaseLabel,
  increaseLabel,
  minLabel,
  maxLabel,
  style,
  entrance,
}: NumberFieldProps) {
  const words = useWords('numberField', englishWords, {
    decrease: decreaseLabel,
    increase: increaseLabel,
  })
  const looks = useLooks(describeLooks)
  const locale = useLocale(ownLocale)
  const design = useDesign()
  const noteId = useId()
  const numberAlign = useNumberAlign()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()

  const [storedValue, setStoredValue] = useState(defaultValue)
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
  const shownValue = pickShownValue(value, storedValue)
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

    setStoredValue(nextValue)
    onValueChange?.(nextValue)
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

  function takeOneStep(direction: StepDirection) {
    takeStep(direction)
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

  // A label of the app's own stands before the number, as it always has.
  function writeLimit(
    limit: number,
    ownLabel: string | undefined,
    writeWords: (amount: string) => string,
  ) {
    const amount = formatNumber(limit, signs, decimals)

    if (ownLabel != null) {
      return `${ownLabel} ${amount}`
    }

    return writeWords(amount)
  }

  function pickNote() {
    if (passedLimit == 'max' && max != null) {
      return writeLimit(max, maxLabel, words.highest)
    }

    if (passedLimit == 'min') {
      return writeLimit(min, minLabel, words.lowest)
    }

    return description
  }

  const note = pickNote()
  const isAtLowest = shownValue != null && shownValue <= min
  const isAtHighest = shownValue != null && max != null && shownValue >= max

  return (
    <TypedFieldFrame
      description={note}
      entrance={entrance}
      error={error}
      isDisabled={disabled}
      isFocused={isFocused}
      label={label}
      noteId={noteId}
      style={style}
    >
      <TextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        editable={disabled == false}
        inputMode={pickInputMode(min, decimals)}
        keyboardType={pickKeyboard(min, decimals)}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="done"
        selection={caretPlace}
        style={looks.input}
        textAlign={numberAlign}
        underlineColorAndroid={design.transparent}
        value={shownText}
        onBlur={finishTyping}
        onChange={handleType}
        onFocus={startTyping}
        onKeyPress={handleKeyPress}
        onSelectionChange={letCaretGo}
        {...describeField({ description: note, error, noteId })}
        {...describeSpinner(shownValue, min, max)}
      />

      {unit != null && (
        <View style={looks.unitSlot}>
          <Text style={looks.unit}>{unit}</Text>
        </View>
      )}

      <StepButton
        direction="down"
        isAtLimit={isAtLowest}
        isDisabled={disabled}
        label={words.decrease}
        onHold={setHeldDirection}
        onStep={takeOneStep}
      />
      <StepButton
        direction="up"
        isAtLimit={isAtHighest}
        isDisabled={disabled}
        label={words.increase}
        onHold={setHeldDirection}
        onStep={takeOneStep}
      />
    </TypedFieldFrame>
  )
}

function StepButton({
  direction,
  label,
  isAtLimit,
  isDisabled,
  onStep,
  onHold,
}: StepButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isBlocked = isDisabled || isAtLimit

  function step() {
    onStep(direction)
  }

  function startHolding() {
    onHold(direction)
  }

  function stopHolding() {
    onHold(null)
  }

  function pickPlate({ pressed }: { pressed: boolean }) {
    return [looks.step, pressed && isBlocked == false && looks.stepPressed]
  }

  // Keeps the caret in the field, and the keyboard open, while this is pressed.
  function keepCaret(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  return (
    <View onPointerDown={keepCaret} style={looks.stepSlot}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled: isBlocked }}
        delayLongPress={HOLD_MILLISECONDS}
        disabled={isDisabled}
        style={pickPlate}
        onLongPress={startHolding}
        onPress={step}
        onPressOut={stopHolding}
      >
        <View style={isAtLimit && looks.markAtLimit}>
          <Icon
            color={design.foreground}
            height={STEP_MARK_SIZE}
            name={pickStepIcon(direction)}
            width={STEP_MARK_SIZE}
          />
        </View>
      </Pressable>
    </View>
  )
}

const STEP_MARK_SIZE = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    unitSlot: {
      justifyContent: 'center',
      paddingEnd: design.fieldPaddingHorizontal,
    },
    unit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    stepSlot: {
      width: design.controlHeightLarge,
      borderStartWidth: 1,
      borderColor: design.input,
    },
    step: {
      flex: 1,
      margin: 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.max(design.radiusMedium - 3, 0),
    },
    stepPressed: {
      backgroundColor: design.secondary,
    },
    markAtLimit: {
      opacity: 0.3,
    },
  })

  return looks
}

function pickShownValue(
  value: number | null | undefined,
  storedValue: number | null,
): number | null {
  if (value === undefined) {
    return storedValue
  }

  return value
}

function pickStepIcon(direction: StepDirection) {
  if (direction == 'up') {
    return 'plus'
  }

  return 'minus'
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

prepareLooks(describeLooks)
