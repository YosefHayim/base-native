import { StyleSheet, View } from 'react-native'
import { GuestPicker } from 'touchmade/guest-picker'

import { couple } from '@/examples/choices/guest-picker-example'

export function GuestPickerCardPicture() {
  return (
    <View style={styles.plate}>
      <GuestPicker defaultValue={couple} entrance="none" />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 280,
  },
})
