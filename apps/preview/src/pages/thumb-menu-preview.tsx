import { ThumbMenu } from 'base-native/thumb-menu'

import copy from '@/copy/thumb-menu.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ThumbMenuPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ThumbMenu />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
