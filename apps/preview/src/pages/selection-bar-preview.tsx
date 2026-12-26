import { SelectionBar } from 'base-native/selection-bar'

import copy from '@/copy/selection-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SelectionBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SelectionBar />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
