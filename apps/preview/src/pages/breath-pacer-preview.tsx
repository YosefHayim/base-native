import { BreathPacer } from 'base-native/breath-pacer'

import copy from '@/copy/breath-pacer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function BreathPacerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <BreathPacer />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
