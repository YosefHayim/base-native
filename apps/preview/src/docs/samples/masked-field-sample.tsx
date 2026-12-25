import { MaskedField } from 'base-native/masked-field'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/masked-field.json'

export function MaskedFieldSample() {
  return (
    <View style={looks.form}>
      <MaskedField
        digits="4155550134"
        entrance="none"
        label={copy.phone}
        maskKind="phone"
        onType={ignoreTyping}
        placeholder={copy.phonePlaceholder}
      />
      <MaskedField
        digits="12252026"
        entrance="none"
        label={copy.date}
        maskKind="date"
        onType={ignoreTyping}
        placeholder={copy.datePlaceholder}
      />
    </View>
  )
}

const formWidth = 224

const looks = StyleSheet.create({
  form: {
    width: formWidth,
    gap: theme.buttonPaddingSmall,
  },
})

function ignoreTyping() {
  return
}
