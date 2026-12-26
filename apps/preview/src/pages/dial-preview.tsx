import { Dial } from 'base-native/dial'

import copy from '@/copy/dial.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DialPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <Dial />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
