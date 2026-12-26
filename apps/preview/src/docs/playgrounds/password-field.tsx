import { PasswordField } from 'base-native/password-field'

import copy from '@/copy/password-field.json'

import { createPlayground } from '../playground-section/playground'

export const passwordFieldPlayground = createPlayground({
  control: PasswordField,
  apiRows: copy.api,
  importsByPath: {
    'base-native/password-field': { PasswordField },
  },
  start: <PasswordField />,
})
