import { ExpandingCard } from 'base-native/expanding-card'

import copy from '@/copy/expanding-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ExpandingCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ExpandingCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
