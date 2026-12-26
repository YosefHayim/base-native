import { ChoiceCard } from 'base-native/choice-card'

import copy from '@/copy/choice-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ChoiceCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ChoiceCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
