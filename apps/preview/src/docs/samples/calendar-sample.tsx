import { Calendar } from 'base-native/calendar'
import { design } from 'base-native/design'

import { FittedSample } from './sample-frame'

export function CalendarSample() {
  return (
    <FittedSample
      sampleHeight={calendarSampleHeight}
      sampleWidth={calendarSampleWidth}
    >
      <Calendar entrance="none" value={dayInFourWeekMonth} />
    </FittedSample>
  )
}

// February 2026 starts on a Sunday, so it needs only four week rows.
const dayInFourWeekMonth = new Date(2026, 1, 12)
const dayColumnCount = 7
const calendarRowCount = 5
const weekGap = 2
const calendarSampleWidth = dayColumnCount * design.controlHeight
const calendarGridHeight =
  calendarRowCount * design.controlHeight + (calendarRowCount - 1) * weekGap
const calendarSampleHeight =
  design.controlHeight + design.dialogGap + calendarGridHeight
