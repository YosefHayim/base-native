import { WeekStrip } from 'touchmade/week-strip'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

const chosenDay = new Date(2027, 2, 10)

const marks = [
  { date: new Date(2027, 2, 8), count: 1 },
  { date: new Date(2027, 2, 10), count: 3 },
  { date: new Date(2027, 2, 12), count: 2 },
]

export function WeekStripCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={130} cardPictureWidth={300}>
      <WeekStrip locale="en-GB" marks={marks} value={chosenDay} />
    </FittedCardPicture>
  )
}
