import { ScratchCard } from 'base-native/scratch-card'

import copy from '@/copy/scratch-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ScratchCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ScratchCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
