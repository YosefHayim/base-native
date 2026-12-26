import { LivePill } from 'base-native/live-pill'

import copy from '@/copy/live-pill.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function LivePillPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <LivePill />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
