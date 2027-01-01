import { StyleSheet } from 'react-native'
import { EventCalendar } from 'touchmade/event-calendar'

import copy from '@/copy/event-calendar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  familyEvents,
  studioEvents,
  studioNow,
} from '@/examples/dates-and-times/event-calendar-events'

export function EventCalendarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.monthNote} title={copy.monthTitle}>
        <ExampleCase api={copy.monthApi} name={copy.monthName} span="full">
          <WindowBox
            id="wide-month"
            style={styles.month}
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
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.dayNote} title={copy.dayTitle}>
        <ExampleCase api={copy.dayApi} name={copy.dayName} span="half">
          <EventCalendar
            defaultEvents={studioEvents}
            defaultView="day"
            entrance="none"
            now={studioNow}
            style={styles.day}
            weekStartsOn="monday"
          />
        </ExampleCase>

        <ExampleCase api={copy.familyApi} name={copy.familyName} span="half">
          <EventCalendar
            defaultEvents={familyEvents}
            entrance="none"
            now={studioNow}
            style={styles.day}
            weekStartsOn="sunday"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// The calendar is taller as soon as it knows that it is wide. Its room is there
// from the start, so nothing below it moves.
const styles = StyleSheet.create({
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
