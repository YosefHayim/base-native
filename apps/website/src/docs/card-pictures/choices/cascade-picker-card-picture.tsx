import { StyleSheet } from 'react-native'
import { CascadePicker } from 'touchmade/cascade-picker'

import copy from '@/copy/cascade-picker.json'

export function CascadePickerCardPicture() {
  return (
    <CascadePicker
      defaultValue={['lisboa', 'lisbon', 'estrela']}
      label={copy.label}
      options={copy.places}
      style={styles.card}
    />
  )
}

const styles = StyleSheet.create({
  card: { width: 240, height: 200, alignSelf: 'center' },
})
