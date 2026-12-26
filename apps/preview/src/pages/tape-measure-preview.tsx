import { TapeMeasure } from 'base-native/tape-measure'

import copy from '@/copy/tape-measure.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TapeMeasurePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <TapeMeasure />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
