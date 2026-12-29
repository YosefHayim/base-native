import { StyleSheet, View } from 'react-native'
import { Field, FieldDescription, FieldLabel } from 'touchmade/field'
import { InputGroup, InputGroupInput } from 'touchmade/input-group'

import copy from '@/copy/field.json'

export function FieldCardPicture() {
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
