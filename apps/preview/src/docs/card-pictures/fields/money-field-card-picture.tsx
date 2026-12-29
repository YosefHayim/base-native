import { StyleSheet, View } from 'react-native'
import { MoneyField } from 'touchmade/money-field'

import copy from '@/copy/money-field.json'

export function MoneyFieldCardPicture() {
  return (
    <View style={looks.plate}>
      <MoneyField
        currency="USD"
        defaultValue={124000}
        entrance="none"
        label={copy.sampleLabel}
        locale={copy.locale}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
