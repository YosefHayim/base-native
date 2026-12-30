import { StyleSheet, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'

export function DatePickerCardPicture() {
  return (
    <View style={styles.plate}>
      <DatePicker entrance="none" layout="single" />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
