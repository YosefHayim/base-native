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
import Svg, { Circle, Path } from 'react-native-svg'
import { Announcement } from './announcement'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Text, TextInput } from './text'
import {
  findClosestTime,
  listAllowedTimes,
  readTypedTime,
  stepTime,
  type TimeLimits,
} from './time-picker-rules'
import {
  readTimeNow,
  type TimeFormat,
  type TimePickerLabels,
  writeTime,
} from './time-picker-words'

interface TimeFieldProps {
  label: string
  time: number | null
  onTimeChange: (time: number | null) => void
  limits: TimeLimits
  format: TimeFormat
  labels: TimePickerLabels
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
}

export function TimeField(props: TimeFieldProps) {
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
  labels,
  placeholder,
  isOpen,
  onOpenPress,
  disabled,
  invalid,
}: TimeFieldProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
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
    setNote(labels.notATime(writeTime(EXAMPLE_TIME, format)))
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
      setNote(labels.movedTime(writeTime(closestTime, format)))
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
    <View style={looks.column}>
      <View style={pickFieldLook(state, looks)}>
        <TextInput
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          aria-invalid={isInvalid}
          autoCapitalize="none"
          autoCorrect={false}
          editable={disabled == false}
          keyboardType={pickKeyboard(format)}
          placeholder={placeholder}
          placeholderTextColor={design.mutedForeground}
          selectTextOnFocus={true}
          style={looks.words}
          submitBehavior="submit"
          value={typedText ?? writeTimeOrNothing(time, format)}
          onBlur={handleBlur}
          onChangeText={handleType}
          onFocus={handleFocus}
          onKeyPress={handleKeyPress}
          onSubmitEditing={takeTypedText}
        />

        <Pressable
          accessibilityLabel={`${label}: ${labels.open}`}
          accessibilityRole="button"
          accessibilityState={{ disabled, expanded: isOpen }}
          disabled={disabled}
          onPress={onOpenPress}
          style={looks.clockButton}
        >
          <ClockDrawing time={time} />
        </Pressable>
      </View>

      <FieldNote isRefused={isRefused} note={note} />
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
  labels,
  placeholder,
  isOpen,
  onOpenPress,
  disabled,
  invalid,
}: TimeFieldProps) {
  const looks = useLooks(describeLooks)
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
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityHint={labels.open}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled, expanded: isOpen }}
      accessibilityValue={{ text: shownTime }}
      disabled={disabled}
      onAccessibilityAction={handleAccessibilityAction}
      onPress={onOpenPress}
      style={pickFieldLook(state, looks)}
    >
      <Text
        numberOfLines={1}
        style={[looks.pressedWords, time == null && looks.placeholder]}
      >
        {time == null && placeholder}
        {shownTime}
      </Text>
      <View style={looks.clockButton}>
        <ClockDrawing time={time} />
      </View>
    </Pressable>
  )
}

function FieldNote({ isRefused, note }: { isRefused: boolean; note: string }) {
  const looks = useLooks(describeLooks)

  return (
    <>
      {note != '' && (
        <Text
          aria-hidden={true}
          style={[looks.note, isRefused && looks.refusedNote]}
        >
          {note}
        </Text>
      )}
      <Announcement words={note} />
    </>
  )
}

// The hands show the chosen time.
function ClockDrawing({ time }: ClockDrawingProps) {
  const design = useDesign()
  const drawnTime = time ?? EMPTY_CLOCK_TIME
  const hourTip = placeHandTip(drawnTime / (12 * 60), HOUR_HAND_LENGTH)
  const minuteTip = placeHandTip(drawnTime / 60, MINUTE_HAND_LENGTH)

  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Circle
        cx={8}
        cy={8}
        r={6.25}
        stroke={design.mutedForeground}
        strokeWidth={1.5}
      />
      <Path
        d={`M${hourTip} L8 8 L${minuteTip}`}
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.25}
      />
    </Svg>
  )
}

const EXAMPLE_TIME = 14 * 60 + 30
const EMPTY_CLOCK_TIME = 9 * 60
const HOUR_HAND_LENGTH = 2.5
const MINUTE_HAND_LENGTH = 4
const BORDER_WIDTH = 1

const ADJUST_ACTIONS = [
  { name: 'activate' },
  { name: 'increment' },
  { name: 'decrement' },
]

function placeHandTip(turns: number, length: number): string {
  const angle = turns * Math.PI * 2
  const across = 8 + Math.sin(angle) * length
  const down = 8 - Math.cos(angle) * length

  return `${across.toFixed(2)} ${down.toFixed(2)}`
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      alignSelf: 'stretch',
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      height: design.controlHeight,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    fieldFocused: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      height: '100%',
      paddingVertical: 0,
      paddingStart: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      // The ring around the whole field replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    pressedWords: {
      flexGrow: 1,
      flexShrink: 1,
      paddingStart: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    placeholder: {
      color: design.mutedForeground,
    },
    clockButton: {
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      paddingHorizontal: design.fieldPaddingHorizontal,
    },
    note: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    refusedNote: {
      color: design.destructive,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFieldLook(
  { isDisabled, isFocused, isInvalid }: FieldState,
  looks: Looks,
) {
  const fieldLook: ViewStyle[] = [looks.field]

  if (isFocused) {
    fieldLook.push(looks.fieldFocused)
  }

  if (isInvalid) {
    fieldLook.push(looks.fieldInvalid)
  }

  if (isDisabled) {
    fieldLook.push(looks.fieldDisabled)
  }

  return fieldLook
}

prepareLooks(describeLooks)
