import { EmojiPicker } from 'base-native/emoji-picker'

import copy from '@/copy/emoji-picker.json'

import { createPlayground } from '../playground-section/playground'

const pickerWidth = { width: 320, maxWidth: '100%' } as const

export const emojiPickerPlayground = createPlayground({
  control: EmojiPicker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/emoji-picker': { EmojiPicker },
  },
  start: <EmojiPicker style={pickerWidth} />,
})
