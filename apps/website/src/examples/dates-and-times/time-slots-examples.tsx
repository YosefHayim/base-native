import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { TimeSlots } from 'touchmade/time-slots'

import copy from '@/copy/time-slots.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { lessonSlots } from './time-slots-example'

const LISBON = 'Europe/Lisbon'
const firstDay = new Date(2027, 2, 15)
const lastDay = new Date(2027, 2, 19)

const classSlots = [
  { start: new Date('2027-03-16T07:30:00Z'), left: 2 },
  { start: new Date('2027-03-16T09:00:00Z'), left: 12 },
  { start: new Date('2027-03-16T10:30:00Z'), left: 0 },
  { start: new Date('2027-03-16T17:30:00Z'), left: 1 },
  { start: new Date('2027-03-16T19:00:00Z'), left: 8 },
  { start: new Date('2027-03-17T07:30:00Z'), left: 3 },
  { start: new Date('2027-03-17T19:00:00Z'), left: 0 },
  { start: new Date('2027-03-18T09:00:00Z'), left: 6 },
  { start: new Date('2027-03-19T17:30:00Z'), left: 4 },
  { start: new Date('2027-03-20T10:00:00Z'), left: 2 },
]

export function TimeSlotsExamples() {
  const [hasFailed, setHasFailed] = useState(true)

  function loadAgain() {
    setHasFailed(false)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <View style={styles.sheet}>
            <TimeSlots slots={classSlots} timeZone={LISBON} />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <View style={styles.sheet}>
            <TimeSlots
              defaultDay={firstDay}
              slots={lessonSlots}
              timeZone={LISBON}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <View style={styles.sheet}>
            <TimeSlots
              busy
              maxDate={lastDay}
              minDate={firstDay}
              slots={[]}
              timeZone={LISBON}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <View style={styles.sheet}>
            <TimeSlots
              failed={hasFailed}
              maxDate={lastDay}
              minDate={firstDay}
              onTryAgain={loadAgain}
              slots={lessonSlots}
              timeZone={LISBON}
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 320,
  },
})
