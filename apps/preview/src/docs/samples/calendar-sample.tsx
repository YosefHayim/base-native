import { Calendar } from 'base-native/calendar'
import { theme } from 'base-native/theme'

import { FittedSample } from './sample-frame'

export function CalendarSample() {
  return (
    <FittedSample
      sampleHeight={calendarSampleHeight}
      sampleWidth={calendarSampleWidth}
    >
      <Calendar entrance="none" selected={dayInFourWeekMonth} />
    </FittedSample>
  )
}

// February 2026 starts on a Sunday, so it needs only four week rows.
const dayInFourWeekMonth = new Date(2026, 1, 12)
const dayColumnCount = 7
const calendarRowCount = 5
const weekGap = 2
const calendarSampleWidth = dayColumnCount * theme.controlHeight
const calendarGridHeight =
  calendarRowCount * theme.controlHeight + (calendarRowCount - 1) * weekGap
const calendarSampleHeight =
  theme.controlHeight + theme.dialogGap + calendarGridHeight
