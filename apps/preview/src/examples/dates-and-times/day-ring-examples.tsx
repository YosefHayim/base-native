import { StyleSheet, Text } from 'react-native'
import { DayRing } from 'touchmade/day-ring'
import { design } from 'touchmade/design'

import copy from '@/copy/day-ring.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const QUIET_HOURS = { start: 1320, end: 390 }
const SHIFT = { start: 540, end: 1020 }
const LOCKED = { start: 780, end: 900 }

export function DayRingExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <DayRing defaultValue={QUIET_HOURS} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.shiftApi} name={copy.shiftName} span="half">
          <DayRing
            defaultValue={SHIFT}
            words={{ to: copy.shiftEndLabel, from: copy.shiftStartLabel }}
            endSign={<Text style={styles.sign}>{copy.closeSign}</Text>}
            longest={600}
            size="sm"
            startSign={<Text style={styles.sign}>{copy.openSign}</Text>}
          />
        </ExampleCase>

        <ExampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <DayRing defaultValue={LOCKED} disabled size="sm" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sign: {
    color: design.foreground,
    fontSize: 12,
  },
})
