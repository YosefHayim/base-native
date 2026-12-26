import { PasswordField } from 'base-native/password-field'
import { StyleSheet } from 'react-native'

import copy from '@/copy/password-field.json'

export function PasswordFieldSample() {
  return (
    <PasswordField
      defaultValue={copy.sampleTyped}
      label={copy.passwordLabel}
      purpose="new"
      style={looks.field}
    />
  )
}

const looks = StyleSheet.create({
  field: {
    width: 200,
  },
})
