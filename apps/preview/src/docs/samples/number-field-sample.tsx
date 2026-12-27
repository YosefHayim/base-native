import { NumberField } from 'base-native/number-field'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/number-field.json'

export function NumberFieldSample() {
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
