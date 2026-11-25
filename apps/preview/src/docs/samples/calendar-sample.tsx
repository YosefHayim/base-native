import { Calendar } from 'base-native/calendar'
import { theme } from 'base-native/theme'

import { FittedSample } from './sample-frame'

const dayColumnCount = 7
const weekRowCount = 6
const weekdayRowCount = 1
const calendarRowCount = weekdayRowCount + weekRowCount
const calendarGapCount = calendarRowCount - 1
const calendarSampleWidth = dayColumnCount * theme.controlHeight
const calendarGridHeight =
  calendarRowCount * theme.controlHeight + calendarGapCount * theme.actionGap
const calendarSampleHeight =
  theme.controlHeight + theme.dialogGap + calendarGridHeight

export function CalendarSample() {
  return (
    <FittedSample
      sampleHeight={calendarSampleHeight}
      sampleWidth={calendarSampleWidth}
    >
      <Calendar entrance="none" />
    </FittedSample>
  )
}
