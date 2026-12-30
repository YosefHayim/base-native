import { StyleSheet } from 'react-native'
import { TapeMeasure } from 'touchmade/tape-measure'

export function TapeMeasureCardPicture() {
  return (
    <TapeMeasure
      defaultValue={172}
      label="Height"
      style={styles.tape}
      unitLabel="cm"
    />
  )
}

const styles = StyleSheet.create({
  tape: {
    width: 220,
  },
})
