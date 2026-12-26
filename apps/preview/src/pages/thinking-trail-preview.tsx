import { ThinkingTrail } from 'base-native/thinking-trail'

import copy from '@/copy/thinking-trail.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ThinkingTrailPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ThinkingTrail />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
