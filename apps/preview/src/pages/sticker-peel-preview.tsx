import { StickerPeel } from 'base-native/sticker-peel'

import copy from '@/copy/sticker-peel.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function StickerPeelPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <StickerPeel />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
