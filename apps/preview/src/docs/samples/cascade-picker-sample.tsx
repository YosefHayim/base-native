import { CascadePicker } from 'base-native/cascade-picker'
import { StyleSheet } from 'react-native'

import copy from '@/copy/cascade-picker.json'

export function CascadePickerSample() {
  return (
    <CascadePicker
      defaultValue={['lisboa', 'lisbon', 'estrela']}
      label={copy.label}
      options={copy.places}
      style={looks.card}
    />
  )
}

const looks = StyleSheet.create({
  card: { width: 240, height: 200, alignSelf: 'center' },
})
