import { StyleSheet } from 'react-native'
import { Dial } from 'touchmade/dial'

export function DialPiece() {
  return (
    <Dial
      defaultValue={21.5}
      label="Living room"
      max={30}
      min={5}
      step={0.5}
      style={styles.dial}
      unit="°"
    />
  )
}

const styles = StyleSheet.create({
  dial: {
    alignSelf: 'center',
  },
})
