import { Masonry } from 'base-native/masonry'

import copy from '@/copy/masonry.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MasonryPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <Masonry />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
