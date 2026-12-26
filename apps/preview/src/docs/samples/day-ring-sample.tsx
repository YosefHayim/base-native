import { DayRing } from 'base-native/day-ring'

const SLEEP = { start: 1395, end: 420 }

export function DayRingSample() {
  return <DayRing defaultValue={SLEEP} size="sm" />
}
