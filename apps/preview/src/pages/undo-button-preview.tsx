import { UndoButton } from 'base-native/undo-button'

import copy from '@/copy/undo-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function UndoButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <UndoButton />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
