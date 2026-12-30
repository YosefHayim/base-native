import { StyleSheet, View } from 'react-native'
import { Combobox, ComboboxTrigger, ComboboxValue } from 'touchmade/combobox'

import copy from '@/copy/combobox.json'

export function ComboboxCardPicture() {
  return (
    <View style={styles.plate}>
      <Combobox entrance="none">
        <ComboboxTrigger>
          <ComboboxValue>{copy.placeholder}</ComboboxValue>
        </ComboboxTrigger>
      </Combobox>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
