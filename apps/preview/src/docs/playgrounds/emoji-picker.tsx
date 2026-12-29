import { EmojiPicker } from 'touchmade/emoji-picker'

import copy from '@/copy/emoji-picker.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const pickerWidth = { width: 320, maxWidth: '100%' } as const

export const emojiPickerPlayground = createPlayground({
  control: EmojiPicker,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/emoji-picker': { EmojiPicker },
  },
  start: (
    <EmojiPicker
      onSkinToneChange={changesSetting('skinTone')}
      style={pickerWidth}
    />
  ),
})
