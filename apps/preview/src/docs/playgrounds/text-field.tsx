import { TextField } from 'touchmade/text-field'

import en from '@/en.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 280, maxWidth: '100%' } as const

export const textFieldPlayground = createPlayground({
  control: TextField,
  apiRows: en.textFieldApi,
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
