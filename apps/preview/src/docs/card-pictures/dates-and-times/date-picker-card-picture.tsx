import { StyleSheet, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'

export function DatePickerCardPicture() {
  return (
    <View style={looks.plate}>
      <DatePicker entrance="none" layout="single" />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
