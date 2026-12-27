import { PasswordField } from 'base-native/password-field'

import copy from '@/copy/password-field.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const fieldWidth = { width: 260, maxWidth: '100%' } as const

export const passwordFieldPlayground = createPlayground({
  control: PasswordField,
  apiRows: copy.api,
  importsByPath: {
    'base-native/password-field': { PasswordField },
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
