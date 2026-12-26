import { CascadePicker } from 'base-native/cascade-picker'

import copy from '@/copy/cascade-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CascadePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <CascadePicker />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
