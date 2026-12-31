import { useState } from 'react'
import {
  type AccessibilityActionEvent,
  Platform,
  Pressable,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
  type ViewStyle,
} from 'react-native'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { Announcement } from '../../device/announcement'
import type { Corner } from '../../icons/icon/shapes'
import { StraightLines } from '../../icons/straight-lines/straight-lines'
import { Text, TextInput } from '../../words-and-labels/text/text'
import {
  findClosestTime,
  listAllowedTimes,
  readTypedTime,
  stepTime,
  type TimeLimits,
} from './rules'
import type { createTimePickerStyles } from './time-picker'
import {
  readTimeNow,
  type TimeFormat,
  type TimePickerWords,
  writeTime,
} from './words'

// The looks of time-picker.tsx that the field uses.
export type TimeFieldLooks = ReturnType<typeof createTimePickerStyles>

export interface TimeFieldProps {
  label: string
  time: number | null
  onTimeChange: (time: number | null) => void
  limits: TimeLimits
  format: TimeFormat
  words: TimePickerWords
  placeholder: string
  isOpen: boolean
  onOpenPress: () => void
  disabled: boolean
  invalid: boolean
}

interface FieldState {
  isDisabled: boolean
  isFocused: boolean
  isInvalid: boolean
}

interface ClockDrawingProps {
  time: number | null
  color: string
}

interface TimeInputProps extends TimeFieldProps {
  looks: TimeFieldLooks
}

export function TimeInput(props: TimeInputProps) {
  if (Platform.OS == 'web') {
    return <TypedTimeField {...props} />
  }

  return <PressedTimeField {...props} />
}

function TypedTimeField({
  label,
  time,
  onTimeChange,
  limits,
  format,
  words,
  placeholder,
  isOpen,
  onOpenPress,
  disabled,
  invalid,
  looks: styles,
}: TimeInputProps) {
  const [typedText, setTypedText] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [isRefused, setIsRefused] = useState(false)
  const [note, setNote] = useState('')

  function handleType(nextText: string) {
    setTypedText(nextText)
    setIsRefused(false)
    setNote('')
  }

  function refuseTypedText() {
    setIsRefused(true)
    setNote(words.notATime(writeTime(EXAMPLE_TIME, format)))
  }

  function takeTypedText() {
    if (typedText == null) {
      return
    }

    if (typedText.trim() == '') {
      setTypedText(null)
      onTimeChange(null)
      return
    }

    const typedTime = readTypedTime({
      typedText,
      hasTwelveHours: format.clock == 12,
      chosenTime: time,
    })

    if (typedTime == null) {
      refuseTypedText()
      return
    }

    const closestTime = findClosestTime(typedTime, listAllowedTimes(limits))

    if (closestTime == null) {
      refuseTypedText()
      return
    }

    if (closestTime != typedTime) {
      setNote(words.movedTime(writeTime(closestTime, format)))
    }

    setTypedText(null)
    onTimeChange(closestTime)
  }

  function bringOldTimeBack() {
    setTypedText(null)
    setIsRefused(false)
    setNote('')
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    switch (event.nativeEvent.key) {
      case 'Escape':
        bringOldTimeBack()
        return

      case 'ArrowUp':
        event.preventDefault()
        bringOldTimeBack()
        onTimeChange(stepFrom(time, 'later', limits))
        return

      case 'ArrowDown':
        event.preventDefault()
        bringOldTimeBack()
        onTimeChange(stepFrom(time, 'earlier', limits))
    }
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
    takeTypedText()
  }

  const isInvalid = invalid || isRefused
  const state = { isDisabled: disabled, isFocused, isInvalid }

  return (
    <View style={styles.column}>
      <View style={pickFieldLook(state, styles)}>
        <TextInput
          accessibilityLabel={label}
          aria-disabled={disabled}
          aria-invalid={isInvalid}
          autoCapitalize="none"
          autoCorrect={false}
          editable={disabled == false}
          keyboardType={pickKeyboard(format)}
          placeholder={placeholder}
          placeholderTextColor={styles.placeholder.color}
          selectTextOnFocus={true}
          style={styles.words}
          submitBehavior="submit"
          value={typedText ?? writeTimeOrNothing(time, format)}
          onBlur={handleBlur}
          onChangeText={handleType}
          onFocus={handleFocus}
          onKeyPress={handleKeyPress}
          onSubmitEditing={takeTypedText}
        />

        <Pressable
          accessibilityLabel={`${label}: ${words.open}`}
          accessibilityRole="button"
          aria-disabled={disabled}
          aria-expanded={isOpen}
          disabled={disabled}
          onPress={onOpenPress}
          style={styles.clockButton}
        >
          <ClockDrawing color={styles.clockDrawing.color} time={time} />
        </Pressable>
      </View>

      <FieldNote isRefused={isRefused} looks={styles} note={note} />
    </View>
  )
}

// On a phone the whole field opens the wheels, and no keyboard comes up.
function PressedTimeField({
  label,
  time,
  onTimeChange,
  limits,
  format,
  words,
  placeholder,
  isOpen,
  onOpenPress,
  disabled,
  invalid,
  looks: styles,
}: TimeInputProps) {
  const shownTime = writeTimeOrNothing(time, format)
  const state = { isDisabled: disabled, isFocused: isOpen, isInvalid: invalid }

  // A screen reader swipes up and down here instead of turning the wheels.
  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        onTimeChange(stepFrom(time, 'later', limits))
        return

      case 'decrement':
        onTimeChange(stepFrom(time, 'earlier', limits))
    }
  }

  return (
    <Pressable
      accessibilityActions={CLOCK_ACTIONS}
      accessibilityHint={words.open}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      aria-disabled={disabled}
      aria-expanded={isOpen}
      aria-valuetext={shownTime}
      disabled={disabled}
      onAccessibilityAction={handleAccessibilityAction}
      onPress={onOpenPress}
      style={pickFieldLook(state, styles)}
    >
      <Text
        numberOfLines={1}
        style={[styles.pressedWords, time == null && styles.placeholder]}
      >
        {time == null && placeholder}
        {shownTime}
      </Text>
      <View style={styles.clockButton}>
        <ClockDrawing color={styles.clockDrawing.color} time={time} />
      </View>
    </Pressable>
  )
}

interface FieldNoteProps {
  isRefused: boolean
  note: string
  looks: TimeFieldLooks
}

function FieldNote({ isRefused, note, looks: styles }: FieldNoteProps) {
  return (
    <>
      {note != '' && (
        <Text
          aria-hidden={true}
          style={[styles.note, isRefused && styles.refusedNote]}
        >
          {note}
        </Text>
      )}
      <Announcement words={note} />
    </>
  )
}

// The hands show the chosen time.
function ClockDrawing({ time, color }: ClockDrawingProps) {
  const drawnTime = time ?? EMPTY_CLOCK_TIME
  const hourTip = placeHandTip(drawnTime / (12 * 60), HOUR_HAND_LENGTH)
  const minuteTip = placeHandTip(drawnTime / 60, MINUTE_HAND_LENGTH)

  return (
    <View style={clockStyles.square}>
      <View style={[clockStyles.ring, { borderColor: color }]} />
      <StraightLines
        color={color}
        height={CLOCK_SIDE}
        lines={[[hourTip, CLOCK_CENTER, minuteTip]]}
        squareSide={CLOCK_SIDE}
        thickness={1.25}
        width={CLOCK_SIDE}
      />
    </View>
  )
}

const CLOCK_SIDE = 16
const CLOCK_CENTER = [8, 8] as const

const clockStyles = StyleSheet.create({
  square: {
    width: CLOCK_SIDE,
    height: CLOCK_SIDE,
  },
  ring: {
    position: 'absolute',
    top: 1,
    left: 1,
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 7,
  },
})

const EXAMPLE_TIME = 14 * 60 + 30
const EMPTY_CLOCK_TIME = 9 * 60
const HOUR_HAND_LENGTH = 2.5
const MINUTE_HAND_LENGTH = 4

const CLOCK_ACTIONS = [{ name: 'activate' }, ...ADJUST_ACTIONS]

function placeHandTip(turns: number, length: number): Corner {
  const angle = turns * Math.PI * 2
  const [centerAcross, centerDown] = CLOCK_CENTER

  return [
    centerAcross + Math.sin(angle) * length,
    centerDown - Math.cos(angle) * length,
  ]
}

function stepFrom(
  time: number | null,
  direction: 'later' | 'earlier',
  limits: TimeLimits,
): number | null {
  const allowedTimes = listAllowedTimes(limits)

  if (time == null) {
    return findClosestTime(readTimeNow(), allowedTimes)
  }

  return stepTime(time, direction, allowedTimes)
}

function writeTimeOrNothing(time: number | null, format: TimeFormat): string {
  if (time == null) {
    return ''
  }

  return writeTime(time, format)
}

// "930" is enough on a full-day clock, so digits are all it needs.
function pickKeyboard({ clock }: TimeFormat) {
  if (clock == 24) {
    return 'number-pad'
  }

  return 'default'
}

function pickFieldLook(
  { isDisabled, isFocused, isInvalid }: FieldState,
  styles: TimeFieldLooks,
) {
  const fieldLook: ViewStyle[] = [styles.field]

  if (isFocused) {
    fieldLook.push(styles.fieldFocused)
  }

  if (isInvalid) {
    fieldLook.push(styles.fieldInvalid)
  }

  if (isDisabled) {
    fieldLook.push(styles.fieldDisabled)
  }

  return fieldLook
}
