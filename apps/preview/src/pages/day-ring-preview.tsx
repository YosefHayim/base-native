import { DayRing } from 'base-native/day-ring'

import copy from '@/copy/day-ring.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DayRingPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <DayRing />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
