import { Field, FieldDescription, FieldLabel } from 'base-native/field'
import { InputGroup, InputGroupInput } from 'base-native/input-group'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/field.json'

export function FieldSample() {
  return (
    <View style={looks.plate}>
      <Field entrance="none">
        <FieldLabel>{copy.fieldLabel}</FieldLabel>

        <InputGroup entrance="none">
          <InputGroupInput placeholder="you@studio.test" />
        </InputGroup>

        <FieldDescription>{copy.fieldDescription}</FieldDescription>
      </Field>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
