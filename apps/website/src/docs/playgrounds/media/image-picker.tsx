import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const imagePickerPlayground = createPlayground({
  control: ImagePicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/image-picker': { ImagePicker } },
  leavesOut: ['value', 'defaultValue', 'source'],
  kinds: { ratio: { type: 'number', least: 0.75, most: 2, step: 0.05 } },
  start: (
    <ImagePicker
      defaultTool="light"
      label={copy.forest.label}
      onValueChange={changesSetting('value')}
      ratio={1.35}
      source={{ uri: copy.forest.uri }}
      value={copy.startAmounts}
    />
  ),
})
