import { design } from 'base-native/design'
import { MaskedField } from 'base-native/masked-field'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/masked-field.json'

export function MaskedFieldSample() {
  return (
    <View style={looks.form}>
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

const looks = StyleSheet.create({
  form: {
    width: formWidth,
    gap: design.buttonPaddingSmall,
  },
})

function ignoreTyping() {
  return
}
