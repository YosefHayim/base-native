import { TextField } from 'base-native/text-field'
import { StyleSheet, View } from 'react-native'

import en from '@/en.json'

export function TextFieldSample() {
  function handleFieldType() {}

  return (
    <View style={looks.plate}>
      <TextField
        entrance="none"
        label={en.textFieldLabel}
        placeholder={en.textFieldPlaceholder}
        value=""
        onChangeText={handleFieldType}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
