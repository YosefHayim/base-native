import { StyleSheet, View } from 'react-native'
import { NumberField } from 'touchmade/number-field'

import copy from '@/copy/number-field.json'

export function NumberFieldCardPicture() {
  return (
    <View style={looks.plate}>
      <NumberField
        defaultValue={4}
        entrance="none"
        label={copy.sampleLabel}
        locale={copy.locale}
        max={8}
        min={1}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
