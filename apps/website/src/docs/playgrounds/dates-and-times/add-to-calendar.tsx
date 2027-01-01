import { AddToCalendar } from 'touchmade/add-to-calendar'

import copy from '@/copy/add-to-calendar.json'
import { createPlayground } from '@/docs/playground-section/playground'
import { dinner } from '@/examples/dates-and-times/add-to-calendar-example'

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
