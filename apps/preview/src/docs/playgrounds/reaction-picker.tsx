import { Bubble, BubbleContent } from 'base-native/bubble'
import { ReactionPicker } from 'base-native/reaction-picker'

import copy from '@/copy/reaction-picker.json'

import { createPlayground } from '../playground-section/playground'

const messageWidth = { width: 300 }

export const reactionPickerPlayground = createPlayground({
  control: ReactionPicker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bubble': { Bubble, BubbleContent },
    'base-native/reaction-picker': { ReactionPicker },
  },
  start: (
    <ReactionPicker
      align="start"
      defaultValue={[
        { emoji: '👍', count: 3 },
        { emoji: '😮', count: 1 },
      ]}
      label={copy.startText}
      style={messageWidth}
    >
      <Bubble entrance="none" variant="muted">
        <BubbleContent>{copy.startText}</BubbleContent>
      </Bubble>
    </ReactionPicker>
  ),
  leavesOut: ['value'],
})
