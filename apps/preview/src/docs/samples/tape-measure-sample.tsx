import { TapeMeasure } from 'base-native/tape-measure'
import { StyleSheet } from 'react-native'

export function TapeMeasureSample() {
  return (
    <TapeMeasure
      defaultValue={172}
      label="Height"
      style={looks.tape}
      unitLabel="cm"
    />
  )
}

const looks = StyleSheet.create({
  tape: {
    width: 220,
  },
})
