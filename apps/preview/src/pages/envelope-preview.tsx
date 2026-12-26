import { Envelope } from 'base-native/envelope'

import copy from '@/copy/envelope.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function EnvelopePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <Envelope />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
