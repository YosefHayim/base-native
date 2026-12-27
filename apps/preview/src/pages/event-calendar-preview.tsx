import { EventCalendar } from 'base-native/event-calendar'
import { StyleSheet } from 'react-native'

import copy from '@/copy/event-calendar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  familyEvents,
  studioEvents,
  studioNow,
} from '@/pages/event-calendar-events'

export function EventCalendarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.monthNote} title={copy.monthTitle}>
        <SampleCase api={copy.monthApi} name={copy.monthName} span="full">
          <EventCalendar
            defaultEvents={studioEvents}
            defaultView="month"
            entrance="none"
            now={studioNow}
            weekStartsOn="monday"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.dayNote} title={copy.dayTitle}>
        <SampleCase api={copy.dayApi} name={copy.dayName} span="half">
          <EventCalendar
            defaultEvents={studioEvents}
            defaultView="day"
            entrance="none"
            now={studioNow}
            style={looks.day}
            weekStartsOn="monday"
          />
        </SampleCase>

        <SampleCase api={copy.familyApi} name={copy.familyName} span="half">
          <EventCalendar
            defaultEvents={familyEvents}
            entrance="none"
            now={studioNow}
            style={looks.day}
            weekStartsOn="sunday"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  day: {
    height: 600,
  },
})
