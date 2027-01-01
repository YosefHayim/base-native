import { Calendar } from 'touchmade/calendar'
import { design } from 'touchmade/design'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function CalendarCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={calendarCardPictureHeight}
      cardPictureWidth={calendarCardPictureWidth}
    >
      <Calendar entrance="none" value={dayInFourWeekMonth} />
    </FittedCardPicture>
  )
}

// February 2026 starts on a Sunday, so it needs only four week rows.
const dayInFourWeekMonth = new Date(2026, 1, 12)
const dayColumnCount = 7
const calendarRowCount = 5
const weekGap = 2
const calendarCardPictureWidth = dayColumnCount * design.controlHeight
const calendarGridHeight =
  calendarRowCount * design.controlHeight + (calendarRowCount - 1) * weekGap
const calendarCardPictureHeight =
  design.controlHeight + design.dialogGap + calendarGridHeight
