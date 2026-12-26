import { ImageCropper } from 'base-native/image-cropper'

import copy from '@/copy/image-cropper.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ImageCropperPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ImageCropper />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
