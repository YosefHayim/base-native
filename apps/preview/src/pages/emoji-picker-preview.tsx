import { EmojiPicker } from 'base-native/emoji-picker'

import copy from '@/copy/emoji-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function EmojiPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <EmojiPicker />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
