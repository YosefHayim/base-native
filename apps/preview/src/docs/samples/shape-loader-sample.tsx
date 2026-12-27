import { type LoaderShape, ShapeLoader } from 'base-native/shape-loader'
import { StyleSheet, View } from 'react-native'

const STARTS: readonly (readonly LoaderShape[])[] = [
  ['flower', 'sun', 'pill'],
  ['square', 'circle', 'flower'],
  ['triangle', 'square', 'sun'],
]

export function ShapeLoaderSample() {
  return (
    <View style={looks.row}>
      {STARTS.map(function showLoader(shapes) {
        return <ShapeLoader key={shapes.join('-')} shapes={shapes} />
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 18,
  },
})
