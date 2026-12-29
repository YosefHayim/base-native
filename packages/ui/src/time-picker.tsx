import { useRef, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SomeWords } from './language'
import { Text } from './text'
import { TimeField } from './time-picker-field'
import { readClockTime, writeClockTime } from './time-picker-rules'
import { TimeWheels } from './time-picker-wheels'
import {
  type Clock,
  englishTimePickerWords,
  type TimePickerWords,
  useTimeFormat,
} from './time-picker-words'
import { useWords } from './use-words'

interface TimePickerProps {
  label: string
  // Always '14:30', however the field shows it.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (time: string | null) => void
  minuteStep?: number
  minTime?: string
  maxTime?: string
  clock?: Clock
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  words?: SomeWords<TimePickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function TimePicker({
  label,
  value,
  defaultValue = null,
  onValueChange,
  minuteStep = 5,
  minTime,
  maxTime,
  clock,
  placeholder = '',
  disabled = false,
  invalid = false,
  words: ownWords,
  style,
  entrance,
}: TimePickerProps) {
  const looks = useLooks(describeLooks)
  const format = useTimeFormat(clock)
  const field = useRef<ViewInstance>(null)
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)

  const words = useWords('timePicker', englishTimePickerWords, {
    ...ownWords,
    title: label ?? ownWords?.title,
  })
  const time = readChosenTime(pickValue(value, storedValue))

  const limits = {
    minuteStep,
    earliest: readChosenTime(minTime),
    latest: readChosenTime(maxTime),
  }

  function changeTime(nextTime: number | null) {
    if (nextTime == time) {
      return
    }

    let nextValue: string | null = null

    if (nextTime != null) {
      nextValue = writeClockTime(nextTime)
    }

    setStoredValue(nextValue)
    onValueChange?.(nextValue)
  }

  function toggleWheels() {
    setIsOpen(isOpen == false)
  }

  function closeWheels() {
    setIsOpen(false)
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <Text aria-hidden={true} style={looks.caption}>
        {label}
      </Text>

      <View ref={field} collapsable={false}>
        <TimeField
          disabled={disabled}
          format={format}
          invalid={invalid}
          isOpen={isOpen}
          label={label}
          labels={words}
          limits={limits}
          placeholder={placeholder}
          time={time}
          onOpenPress={toggleWheels}
          onTimeChange={changeTime}
        />
      </View>

      <TimeWheels
        anchorRef={field}
        format={format}
        isOpen={isOpen}
        labels={words}
        limits={limits}
        time={time}
        onClose={closeWheels}
        onTimeChange={changeTime}
      />
    </Entrance>
  )
}

function pickValue(
  value: string | null | undefined,
  storedValue: string | null,
): string | null {
  if (value === undefined) {
    return storedValue
  }

  return value
}

function readChosenTime(clockTime: string | null | undefined): number | null {
  if (clockTime == null) {
    return null
  }

  return readClockTime(clockTime)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    caption: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
