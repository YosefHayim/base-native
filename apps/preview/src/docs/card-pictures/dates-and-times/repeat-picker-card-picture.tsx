import { StyleSheet, View } from 'react-native'
import { RepeatPicker } from 'touchmade/repeat-picker'

import {
  everySecondWeek,
  MONDAY,
} from '@/examples/dates-and-times/repeat-picker-example'

export function RepeatPickerCardPicture() {
  return (
    <View style={looks.plate}>
      <RepeatPicker
        defaultValue={everySecondWeek}
        entrance="none"
        startDate={MONDAY}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    width: 300,
  },
})
