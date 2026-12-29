import { EmojiPicker } from 'touchmade/emoji-picker'

import copy from '@/copy/emoji-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const recentlyUsed = ['🎉', '👍🏽', '❤️', '😂', '🙏🏽']

export function EmojiPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.recentNote} title={copy.recentTitle}>
        <ExampleCase api={copy.recentApi} name={copy.recentName} span="half">
          <EmojiPicker recent={recentlyUsed} skinTone="medium" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <EmojiPicker
            groupLabels={copy.groups}
            searchLabel={copy.searchPortuguese}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
