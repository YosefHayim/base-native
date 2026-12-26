import { FloorPlan } from 'base-native/floor-plan'

import copy from '@/copy/floor-plan.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function FloorPlanPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <FloorPlan />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
