import { AddToCalendar } from 'touchmade/add-to-calendar'
import { createPlayground } from '@/docs/playground-section/playground'
import { dinner } from './example'
import copy from './words.json'

export const addToCalendarPlayground = createPlayground({
  control: AddToCalendar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/add-to-calendar': { AddToCalendar } },
  start: (
    <AddToCalendar calendars={['apple', 'google', 'outlook']} event={dinner} />
  ),
  leavesOut: ['onAddToPhone', 'fileUrl'],
  dataTypes: { event: 'EventForCalendar', calendars: 'CalendarChoice[]' },
  writesDatesInUtc: true,
})
