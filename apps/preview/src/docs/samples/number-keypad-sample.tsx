import { NumberKeypad } from 'base-native/number-keypad'
import { StyleSheet } from 'react-native'

export function NumberKeypadSample() {
  return <NumberKeypad entrance="none" size="sm" style={looks.keypad} />
}

const looks = StyleSheet.create({
  keypad: {
    transform: [{ scale: 0.8 }],
  },
})
