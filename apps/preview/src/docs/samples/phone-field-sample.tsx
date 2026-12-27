import { PhoneField } from 'base-native/phone-field'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/phone-field.json'

export function PhoneFieldSample() {
  return (
    <View style={looks.plate}>
      <PhoneField
        defaultValue={copy.sampleValue}
        entrance="none"
        label={copy.sampleLabel}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
