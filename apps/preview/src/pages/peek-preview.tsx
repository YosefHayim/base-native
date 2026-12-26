import { Peek } from 'base-native/peek'

import copy from '@/copy/peek.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PeekPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <Peek />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
