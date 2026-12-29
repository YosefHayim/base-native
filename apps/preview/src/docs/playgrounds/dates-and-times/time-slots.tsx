import { TimeSlots } from 'touchmade/time-slots'

import copy from '@/copy/time-slots.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const slots = [
  { start: new Date('2027-03-15T09:00:00Z'), taken: true },
  { start: new Date('2027-03-16T08:00:00Z') },
  { start: new Date('2027-03-16T09:00:00Z'), left: 2 },
  { start: new Date('2027-03-16T10:00:00Z'), taken: true },
  { start: new Date('2027-03-16T18:30:00Z') },
  { start: new Date('2027-03-18T14:00:00Z') },
]
const chosenStart = new Date('2027-03-16T08:00:00Z')
const slotsWidth = { width: 300, maxWidth: '100%' } as const

export const timeSlotsPlayground = createPlayground({
  control: TimeSlots,
  apiRows: copy.api,
  importsByPath: { 'touchmade/time-slots': { TimeSlots } },
  start: (
    <TimeSlots
      clock={24}
      loading={false}
      onTimeZoneChange={changesSetting('timeZone')}
      onValueChange={changesSetting('value')}
      slots={slots}
      style={slotsWidth}
      timeZone="Europe/Berlin"
      timeZones={copy.timeZones}
      value={chosenStart}
    />
  ),
  leavesOut: ['defaultValue', 'defaultDay', 'timeZone', 'labels'],
  writesDatesInUtc: true,
})
