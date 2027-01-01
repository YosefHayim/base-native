import { StyleSheet, View } from 'react-native'
import { PhoneField } from 'touchmade/phone-field'

import copy from './words.json'

export function PhoneFieldCardPicture() {
  return (
    <View style={styles.plate}>
      <PhoneField
        defaultValue={copy.sampleValue}
        entrance="none"
        label={copy.sampleLabel}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
