import { DevelopingPhoto } from 'base-native/developing-photo'

import copy from '@/copy/developing-photo.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DevelopingPhotoPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <DevelopingPhoto />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
