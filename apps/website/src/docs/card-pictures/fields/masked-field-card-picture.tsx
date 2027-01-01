import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { MaskedField } from 'touchmade/masked-field'

import copy from '@/copy/masked-field.json'

export function MaskedFieldCardPicture() {
  return (
    <View style={styles.form}>
      <MaskedField
        value="4155550134"
        entrance="none"
        label={copy.phone}
        kind="phone"
        onChangeText={ignoreTyping}
        placeholder={copy.phonePlaceholder}
      />
      <MaskedField
        value="12252026"
        entrance="none"
        label={copy.date}
        kind="date"
        onChangeText={ignoreTyping}
        placeholder={copy.datePlaceholder}
      />
    </View>
  )
}

const formWidth = 224

const styles = StyleSheet.create({
  form: {
    width: formWidth,
    gap: design.buttonPaddingSmall,
  },
})

function ignoreTyping() {
  return
}
