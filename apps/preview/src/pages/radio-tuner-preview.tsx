import { RadioTuner } from 'base-native/radio-tuner'

import copy from '@/copy/radio-tuner.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function RadioTunerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <RadioTuner />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
