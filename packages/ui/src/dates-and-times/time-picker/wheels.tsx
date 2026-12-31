import type { RefObject } from 'react'
import {
  Platform,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import {
  type WheelChoice,
  type WheelColumn,
  WheelPicker,
} from '../../sliders/wheel-picker/wheel-picker'
import {
  type DayHalf,
  findClosestTime,
  joinTime,
  listAllowedTimes,
  readDayHalf,
  readHour,
  readMinute,
  readTwelveHour,
  type TimeLimits,
} from './rules'
import {
  isDayHalfFirst,
  readTimeNow,
  type TimeFormat,
  type TimePickerWords,
  writeDayHalf,
} from './words'

interface TimeWheelsProps {
  anchorRef: RefObject<ViewInstance | null>
  isOpen: boolean
  time: number | null
  onTimeChange: (time: number) => void
  onClose: () => void
  limits: TimeLimits
  format: TimeFormat
  words: TimePickerWords
}

export function TimeWheels({
  anchorRef,
  isOpen,
  time,
  onTimeChange,
  onClose,
  limits,
  format,
  words,
}: TimeWheelsProps) {
  const styles = useStyles(createStyles)
  const allowedTimes = listAllowedTimes(limits)
  const startingTime = findClosestTime(time ?? readTimeNow(), allowedTimes)

  if (startingTime == null) {
    return null
  }

  const columns = listColumns(allowedTimes, format)

  function takeWheels(chosenIds: readonly string[]) {
    const wheelTime = readWheels(columns, chosenIds)
    const closestTime = findClosestTime(wheelTime, allowedTimes)

    if (closestTime != null) {
      onTimeChange(closestTime)
    }
  }

  // Hours stand left of the minutes in every language.
  return (
    <FloatingPanel
      anchorRef={anchorRef}
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="dialog"
      leastWidth={LEAST_WHEELS_WIDTH}
      mostWidth={MOST_WHEELS_WIDTH}
      onClose={onClose}
    >
      <View dir="ltr" style={pickPhoneDirection()}>
        <WheelPicker
          // The panel around it already has the surface.
          style={styles.wheels}
          columns={columns}
          defaultValue={placeWheels(columns, startingTime, format)}
          entrance="none"
          words={{
            title: words.title,
            cancel: words.cancel,
            confirm: words.confirm,
          }}
          open={true}
          onConfirm={takeWheels}
          onOpenChange={onClose}
        />
      </View>
    </FloatingPanel>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wheels: {
      backgroundColor: design.transparent,
      borderWidth: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)

const LEAST_WHEELS_WIDTH = 280
const MOST_WHEELS_WIDTH = 360

const HOURS = 'hours'
const MINUTES = 'minutes'
const DAY_HALVES = 'day-halves'

// A browser follows "dir" and doesn't know this style.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

function listColumns(
  allowedTimes: readonly number[],
  format: TimeFormat,
): readonly WheelColumn[] {
  const minuteColumn = {
    id: MINUTES,
    choices: listChoices(allowedTimes, readMinute),
  }

  if (format.clock == 24) {
    const hourColumn = {
      id: HOURS,
      choices: listChoices(allowedTimes, readHour),
    }

    return [hourColumn, minuteColumn]
  }

  const twelveHourColumn = {
    id: HOURS,
    choices: listTwelveHours(allowedTimes),
  }

  const dayHalfColumn = {
    id: DAY_HALVES,
    choices: listDayHalves(allowedTimes, format.locale),
  }

  if (isDayHalfFirst(format.locale)) {
    return [dayHalfColumn, twelveHourColumn, minuteColumn]
  }

  return [twelveHourColumn, minuteColumn, dayHalfColumn]
}

function listChoices(
  allowedTimes: readonly number[],
  readPart: (time: number) => number,
): readonly WheelChoice[] {
  const parts = Array.from(new Set(allowedTimes.map(readPart)))

  const partsInOrder = [...parts].sort(function bySize(one, other) {
    return one - other
  })

  return partsInOrder.map(function toChoice(part) {
    return { id: String(part), label: String(part).padStart(2, '0') }
  })
}

// Twelve comes first: 12, 1, 2 … 11, as the hours of a half day pass.
function listTwelveHours(
  allowedTimes: readonly number[],
): readonly WheelChoice[] {
  const hours = Array.from(new Set(allowedTimes.map(readTwelveHour)))

  const hoursInOrder = [...hours].sort(function asTheyPass(one, other) {
    return (one % 12) - (other % 12)
  })

  return hoursInOrder.map(function toChoice(hour) {
    return { id: String(hour), label: String(hour) }
  })
}

function listDayHalves(
  allowedTimes: readonly number[],
  locale: string,
): readonly WheelChoice[] {
  const dayHalves = Array.from(new Set(allowedTimes.map(readDayHalf)))

  return dayHalves.map(function toChoice(dayHalf) {
    return { id: dayHalf, label: writeDayHalf(dayHalf, locale) }
  })
}

function placeWheels(
  columns: readonly WheelColumn[],
  time: number,
  format: TimeFormat,
): readonly string[] {
  return columns.map(function placeWheel(column) {
    if (column.id == MINUTES) {
      return String(readMinute(time))
    }

    if (column.id == DAY_HALVES) {
      return readDayHalf(time)
    }

    if (format.clock == 24) {
      return String(readHour(time))
    }

    return String(readTwelveHour(time))
  })
}

function readWheels(
  columns: readonly WheelColumn[],
  chosenIds: readonly string[],
): number {
  let hour = 0
  let minute = 0
  let dayHalf: DayHalf | null = null

  for (const [place, column] of columns.entries()) {
    const chosenId = chosenIds[place]

    if (column.id == HOURS) {
      hour = Number(chosenId)
    }

    if (column.id == MINUTES) {
      minute = Number(chosenId)
    }

    if (chosenId == 'am' || chosenId == 'pm') {
      dayHalf = chosenId
    }
  }

  return joinTime(hour, minute, dayHalf)
}
