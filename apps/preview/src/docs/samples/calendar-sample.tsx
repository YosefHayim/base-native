import { Calendar } from 'base-native/calendar'
import { theme } from 'base-native/theme'

import { FittedSample } from './sample-frame'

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

const calendarRowCount = 1 + 6
const calendarGapCount = calendarRowCount - 1
const calendarSampleWidth = 7 * theme.controlHeight
const calendarGridHeight =
  calendarRowCount * theme.controlHeight + calendarGapCount * theme.actionGap
const calendarSampleHeight =
  theme.controlHeight + theme.dialogGap + calendarGridHeight
