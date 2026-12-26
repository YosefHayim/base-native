import { StreakMap } from 'base-native/streak-map'

import copy from '@/copy/streak-map.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function StreakMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <StreakMap />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
