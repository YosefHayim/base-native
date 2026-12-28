import { StyleSheet } from 'react-native'
import { EventCalendar } from 'touchmade/event-calendar'

import copy from '@/copy/event-calendar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'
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
          <WindowBox
            id="wide-month"
            style={looks.month}
            windowLooks={monthLooks}
          >
            <EventCalendar
              defaultEvents={studioEvents}
              defaultView="month"
              entrance="none"
              now={studioNow}
              weekStartsOn="monday"
            />
          </WindowBox>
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

// The calendar is taller as soon as it knows that it is wide. Its room is there
// from the start, so nothing below it moves.
const looks = StyleSheet.create({
  month: {
    minHeight: 660,
  },
  day: {
    height: 600,
  },
})

const narrowestWindowWithWideMonth = 666

const monthLooks: WindowLook[] = [
  { below: narrowestWindowWithWideMonth, look: { minHeight: 0 } },
]
