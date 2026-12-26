import { ConfidenceText } from 'base-native/confidence-text'

import copy from '@/copy/confidence-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ConfidenceTextPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ConfidenceText />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
