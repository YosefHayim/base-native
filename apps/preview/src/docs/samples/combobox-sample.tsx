import { Combobox, ComboboxTrigger, ComboboxValue } from 'base-native/combobox'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/combobox.json'

export function ComboboxSample() {
  return (
    <View style={looks.plate}>
      <Combobox entrance="none">
        <ComboboxTrigger>
          <ComboboxValue>{copy.placeholder}</ComboboxValue>
        </ComboboxTrigger>
      </Combobox>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
