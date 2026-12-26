import { ReorderList } from 'base-native/reorder-list'

import copy from '@/copy/reorder-list.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ReorderListPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ReorderList />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
