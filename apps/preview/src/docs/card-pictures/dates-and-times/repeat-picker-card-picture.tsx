import { StyleSheet, View } from 'react-native'
import { RepeatPicker } from 'touchmade/repeat-picker'

import {
  everySecondWeek,
  MONDAY,
} from '@/examples/dates-and-times/repeat-picker-example'

export function RepeatPickerCardPicture() {
  return (
    <View style={styles.plate}>
      <RepeatPicker
        defaultValue={everySecondWeek}
        entrance="none"
        startDate={MONDAY}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 300,
  },
})
