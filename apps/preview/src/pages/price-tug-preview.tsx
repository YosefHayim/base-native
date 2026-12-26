import { PriceTug } from 'base-native/price-tug'

import copy from '@/copy/price-tug.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PriceTugPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <PriceTug />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
