import { StyleSheet } from 'react-native'
import { NumberKeypad } from 'touchmade/number-keypad'

export function NumberKeypadCardPicture() {
  return <NumberKeypad entrance="none" size="sm" style={styles.keypad} />
}

const styles = StyleSheet.create({
  keypad: {
    transform: [{ scale: 0.8 }],
  },
})
