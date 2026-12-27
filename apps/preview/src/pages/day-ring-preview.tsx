import { DayRing } from 'base-native/day-ring'
import { design } from 'base-native/design'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/day-ring.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const QUIET_HOURS = { start: 1320, end: 390 }
const SHIFT = { start: 540, end: 1020 }
const LOCKED = { start: 780, end: 900 }

export function DayRingPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <DayRing defaultValue={QUIET_HOURS} size="sm" />
        </SampleCase>

        <SampleCase api={copy.shiftApi} name={copy.shiftName} span="half">
          <DayRing
            defaultValue={SHIFT}
            endLabel={copy.shiftEndLabel}
            endSign={<Text style={looks.sign}>{copy.closeSign}</Text>}
            longest={600}
            size="sm"
            startLabel={copy.shiftStartLabel}
            startSign={<Text style={looks.sign}>{copy.openSign}</Text>}
          />
        </SampleCase>

        <SampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <DayRing defaultValue={LOCKED} disabled size="sm" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sign: {
    color: design.foreground,
    fontSize: 12,
  },
})
