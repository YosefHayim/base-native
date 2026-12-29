import { StyleSheet, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'

import copy from '@/copy/date-picker.json'

export function DatePickerCardPicture() {
  return (
    <View style={looks.plate}>
      <DatePicker entrance="none" labels={copy.labels} layout="single" />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
