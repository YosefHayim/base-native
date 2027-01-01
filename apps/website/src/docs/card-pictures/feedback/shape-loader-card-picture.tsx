import { StyleSheet, View } from 'react-native'
import { type LoaderShape, ShapeLoader } from 'touchmade/shape-loader'

const STARTS: readonly (readonly LoaderShape[])[] = [
  ['flower', 'sun', 'pill'],
  ['square', 'circle', 'flower'],
  ['triangle', 'square', 'sun'],
]

export function ShapeLoaderCardPicture() {
  return (
    <View style={styles.row}>
      {STARTS.map(function showLoader(shapes) {
        return <ShapeLoader key={shapes.join('-')} shapes={shapes} />
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 18,
  },
})
