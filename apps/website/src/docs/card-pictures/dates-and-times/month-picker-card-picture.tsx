import { StyleSheet, View } from 'react-native'
import { MonthPicker } from 'touchmade/month-picker'

const span = { from: new Date(2027, 1, 1), to: new Date(2027, 6, 31) }

export function MonthPickerCardPicture() {
  return (
    <View style={styles.frame}>
      <MonthPicker mode="range" value={span} />
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: 240,
    alignSelf: 'center',
  },
})
