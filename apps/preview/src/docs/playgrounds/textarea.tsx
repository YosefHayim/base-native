import { Textarea } from 'base-native/textarea'

import copy from '@/copy/textarea.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const textareaPlayground = createPlayground({
  control: Textarea,
  apiRows: copy.api,
  importsByPath: { 'base-native/textarea': { Textarea } },
  start: (
    <Textarea
      value=""
      onChangeText={changesSetting('value')}
      placeholder={copy.placeholder}
      style={stageWidth}
    />
  ),
  leavesOut: ['defaultValue'],
})
