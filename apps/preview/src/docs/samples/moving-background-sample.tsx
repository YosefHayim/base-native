import { MovingBackground } from 'base-native/moving-background'
import { StyleSheet } from 'react-native'

export function MovingBackgroundSample() {
  return (
    <MovingBackground color="#5b5bd6" style={looks.screen} variant="lines" />
  )
}

const looks = StyleSheet.create({
  screen: {
    width: 200,
    height: 140,
    alignSelf: 'center',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
})
