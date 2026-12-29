import { StyleSheet } from 'react-native'
import { TapeMeasure } from 'touchmade/tape-measure'

export function TapeMeasureCardPicture() {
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
