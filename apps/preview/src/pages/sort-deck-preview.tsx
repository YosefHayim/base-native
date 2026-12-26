import { SortDeck } from 'base-native/sort-deck'

import copy from '@/copy/sort-deck.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SortDeckPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SortDeck />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
