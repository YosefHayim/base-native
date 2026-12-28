import { WeekStrip } from 'touchmade/week-strip'

import { FittedSample } from './sample-frame'

const chosenDay = new Date(2027, 2, 10)

const marks = [
  { date: new Date(2027, 2, 8), count: 1 },
  { date: new Date(2027, 2, 10), count: 3 },
  { date: new Date(2027, 2, 12), count: 2 },
]

export function WeekStripSample() {
  return (
    <FittedSample sampleHeight={130} sampleWidth={300}>
      <WeekStrip locale="en-GB" marks={marks} value={chosenDay} />
    </FittedSample>
  )
}
