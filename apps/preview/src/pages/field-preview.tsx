import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'base-native/field'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/field.json'

const fieldErrors = [{ message: copy.fieldError }]

export function FieldPreview() {
  return (
    <Field invalid orientation="vertical" style={looks.field}>
      <FieldLabel>{copy.fieldLabel}</FieldLabel>
      <FieldDescription>{copy.fieldDescription}</FieldDescription>
      <FieldError errors={fieldErrors} />
    </Field>
  )
}

const looks = StyleSheet.create({
  field: {
    maxWidth: theme.dialogMaxWidth,
  },
})
