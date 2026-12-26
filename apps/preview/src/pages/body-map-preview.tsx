import { BodyMap } from 'base-native/body-map'

import copy from '@/copy/body-map.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function BodyMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <BodyMap />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
