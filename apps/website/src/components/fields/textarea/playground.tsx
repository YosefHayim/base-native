import { Textarea } from 'touchmade/textarea'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const textareaPlayground = createPlayground({
  control: Textarea,
  apiRows: copy.api,
  importsByPath: { 'touchmade/textarea': { Textarea } },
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
