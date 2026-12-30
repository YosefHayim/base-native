import { StyleSheet } from 'react-native'
import { MovingBackground } from 'touchmade/moving-background'

export function MovingBackgroundCardPicture() {
  return (
    <MovingBackground color="#5b5bd6" style={styles.screen} variant="lines" />
  )
}

const styles = StyleSheet.create({
  screen: {
    width: 200,
    height: 140,
    alignSelf: 'center',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
})
