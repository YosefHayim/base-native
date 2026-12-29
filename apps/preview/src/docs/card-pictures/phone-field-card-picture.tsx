import { StyleSheet, View } from 'react-native'
import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/phone-field.json'

export function PhoneFieldCardPicture() {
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
