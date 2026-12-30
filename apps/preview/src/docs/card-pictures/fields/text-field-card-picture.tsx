import { StyleSheet, View } from 'react-native'
import { TextField } from 'touchmade/text-field'

import en from '@/en.json'

export function TextFieldCardPicture() {
  function handleFieldType() {}

  return (
    <View style={styles.plate}>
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

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
