import { WeekStrip } from 'base-native/week-strip'

import copy from '@/copy/week-strip.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function WeekStripPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <WeekStrip />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
