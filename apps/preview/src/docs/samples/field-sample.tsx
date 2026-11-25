import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'base-native/field'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/field.json'

export function FieldSample() {
  return (
    <View style={looks.plate}>
      <Field entrance="none" invalid>
        <FieldLabel>{copy.fieldLabel}</FieldLabel>
        <FieldDescription>{copy.fieldDescription}</FieldDescription>
        <FieldError errors={fieldNotes} />
      </Field>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})

const fieldNotes = [{ message: copy.fieldError }]
