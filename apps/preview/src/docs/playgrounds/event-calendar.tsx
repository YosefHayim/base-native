import { EventCalendar } from 'base-native/event-calendar'

import copy from '@/copy/event-calendar.json'
import { studioEvents } from '@/pages/event-calendar-events'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const calendarSize = { width: '100%' as const, height: 560 }
const chosenDay = new Date(2027, 2, 9)
const shownEvents = studioEvents.filter(function isShort({ id }) {
  return ['fair', 'glazing', 'rossi', 'firing'].includes(id)
})

export const eventCalendarPlayground = createPlayground({
  control: EventCalendar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/event-calendar': { EventCalendar },
  },
  start: (
    <EventCalendar
      defaultEvents={shownEvents}
      now={chosenDay}
      onViewChange={changesSetting('view')}
      startHour={8}
      step={15}
      style={calendarSize}
      view="week"
    />
  ),
  leavesOut: ['events', 'defaultEvents', 'date', 'defaultDate', 'defaultView'],
  kinds: {
    startHour: { type: 'number', least: 0, most: 14, step: 1 },
    step: { type: 'number', least: 5, most: 60, step: 5 },
  },
  dataTypes: { defaultEvents: 'CalendarEvent[]', view: 'EventCalendarView' },
  isWide: true,
})
