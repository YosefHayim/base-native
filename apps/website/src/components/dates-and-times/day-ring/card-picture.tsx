import { DayRing } from 'touchmade/day-ring'

const SLEEP = { start: 1395, end: 420 }

export function DayRingCardPicture() {
  return <DayRing defaultValue={SLEEP} size="sm" />
}
