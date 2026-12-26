import { SunPath } from 'base-native/sun-path'

import copy from '@/copy/sun-path.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SunPathPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SunPath />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
