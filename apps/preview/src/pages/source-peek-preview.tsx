import { SourcePeek } from 'base-native/source-peek'

import copy from '@/copy/source-peek.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SourcePeekPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SourcePeek />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
