import { PasswordField } from 'touchmade/password-field'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/password-field.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const fieldWidth = { width: 260, maxWidth: '100%' } as const

export const passwordFieldPlayground = createPlayground({
  control: PasswordField,
  apiRows: copy.api,
  otherKitParts: [TextField],
  importsByPath: {
    'touchmade/password-field': { PasswordField },
  },
  start: (
    <PasswordField
      label={copy.playgroundLabel}
      purpose="new"
      style={fieldWidth}
      value=""
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'strength'],
})
