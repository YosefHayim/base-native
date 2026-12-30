import { StyleSheet } from 'react-native'
import { PasswordField } from 'touchmade/password-field'

import copy from '@/copy/password-field.json'

export function PasswordFieldCardPicture() {
  return (
    <PasswordField
      defaultValue={copy.sampleTyped}
      label={copy.passwordLabel}
      purpose="new"
      style={styles.field}
    />
  )
}

const styles = StyleSheet.create({
  field: {
    width: 200,
  },
})
