import { PhotoPile } from 'base-native/photo-pile'

import copy from '@/copy/photo-pile.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PhotoPilePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <PhotoPile />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
