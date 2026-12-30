import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { EventCalendar } from 'touchmade/event-calendar'

import copy from '@/copy/event-calendar.json'
import { docsColors } from '@/docs/theme/docs-colors'
import {
  studioEvents,
  studioNow,
} from '@/examples/dates-and-times/event-calendar-events'

const EVENT_MINUTES = 60

export function EventCalendarShowcase() {
  const [events, setEvents] = useState(studioEvents)

  function saveEvent(changedEvent: (typeof events)[number]) {
    setEvents(function replaceEvent(currentEvents) {
      return currentEvents.map(function pickEvent(event) {
        if (event.id == changedEvent.id) {
          return changedEvent
        }

        return event
      })
    })
  }

  function addEvent(from: Date) {
    const to = new Date(from.getTime() + EVENT_MINUTES * 60000)
    const id = `added ${events.length}`

    setEvents([...events, { id, title: copy.showcaseAdded, from, to }])
  }

  return (
    <View style={styles.sheet}>
      <EventCalendar
        entrance="none"
        events={events}
        now={studioNow}
        onAdd={addEvent}
        onEventChange={saveEvent}
        style={styles.calendar}
        weekStartsOn="monday"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    padding: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  calendar: {
    height: 640,
  },
})
