import { type ReactNode, useRef, useState } from 'react'
import {
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { type TimeFieldLooks, TimeInput } from './time-picker-input'
import { readClockTime, writeClockTime } from './time-picker-rules'
import { TimeWheels } from './time-picker-wheels'
import {
  type Clock,
  englishTimePickerWords,
  type TimePickerWords,
  useTimeFormat,
} from './time-picker-words'

export interface TimePickerProps {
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

interface TimePickerRootProps extends TimePickerProps {
  frameStyle: StyleProp<ViewStyle>
  looks: TimeFieldLooks
  // What stands above the field.
  children: ReactNode
}

// Keeps the chosen time and opens the wheels.
export function TimePickerRoot({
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
  words: passedWords,
  style,
  entrance,
  frameStyle,
  looks,
  children,
}: TimePickerRootProps) {
  const format = useTimeFormat(clock)
  const field = useRef<ViewInstance>(null)
  const [currentValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isOpen, setIsOpen] = useState(false)

  const words = useWords('timePicker', englishTimePickerWords, {
    ...passedWords,
    title: label ?? passedWords?.title,
  })
  const time = readChosenTime(currentValue)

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

    changeValue(nextValue)
  }

  function toggleWheels() {
    setIsOpen(isOpen == false)
  }

  function closeWheels() {
    setIsOpen(false)
  }

  return (
    <Entrance preset={entrance} style={[frameStyle, style]}>
      {children}

      <View ref={field} collapsable={false}>
        <TimeInput
          looks={looks}
          disabled={disabled}
          format={format}
          invalid={invalid}
          isOpen={isOpen}
          label={label}
          words={words}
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
        words={words}
        limits={limits}
        time={time}
        onClose={closeWheels}
        onTimeChange={changeTime}
      />
    </Entrance>
  )
}

function readChosenTime(clockTime: string | null | undefined): number | null {
  if (clockTime == null) {
    return null
  }

  return readClockTime(clockTime)
}
