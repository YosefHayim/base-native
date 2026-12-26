import { ApprovalCard } from 'base-native/approval-card'

import copy from '@/copy/approval-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ApprovalCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ApprovalCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
