import { TextField } from 'touchmade/text-field'

import copy from '@/copy/text-field.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import en from '@/en.json'

const stageWidth = { width: 280, maxWidth: '100%' } as const

export const textFieldPlayground = createPlayground({
  control: TextField,
  apiRows: copy.api,
  importsByPath: { 'touchmade/text-field': { TextField } },
  start: (
    <TextField
      label={en.textFieldEmailLabel}
      value=""
      placeholder={en.textFieldEmailPlaceholder}
      onChangeText={changesSetting('value')}
      kind="email"
      style={stageWidth}
    />
  ),
})
