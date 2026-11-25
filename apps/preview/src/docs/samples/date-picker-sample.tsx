import { DatePicker } from 'base-native/date-picker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/date-picker.json'

export function DatePickerSample() {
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
