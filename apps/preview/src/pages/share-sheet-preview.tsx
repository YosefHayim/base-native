import { ShareSheet } from 'base-native/share-sheet'

import copy from '@/copy/share-sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ShareSheetPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ShareSheet />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
