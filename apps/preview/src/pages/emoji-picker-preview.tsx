import { EmojiPicker } from 'base-native/emoji-picker'

import copy from '@/copy/emoji-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const recentlyUsed = ['🎉', '👍🏽', '❤️', '😂', '🙏🏽']

export function EmojiPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.recentNote} title={copy.recentTitle}>
        <SampleCase api={copy.recentApi} name={copy.recentName} span="half">
          <EmojiPicker recent={recentlyUsed} skinTone="medium" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <EmojiPicker
            groupLabels={copy.groups}
            searchLabel={copy.searchPortuguese}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
