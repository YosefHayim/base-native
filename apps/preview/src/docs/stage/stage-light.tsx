import { StyleSheet, View } from 'react-native'

// A wall, a floor and one large soft light from the upper left. The colors are
// in component-page-rules.ts, because React Native styles have no gradients.
export function StageLight() {
  return (
    <View aria-hidden id="stage-light" style={looks.light}>
      <View id="stage-beam" style={looks.beam} />
      <View id="stage-floor" style={looks.floor} />
      <View id="stage-end" style={looks.end} />
    </View>
  )
}

const looks = StyleSheet.create({
  light: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  beam: {
    position: 'absolute',
    top: '-20%',
    left: '26%',
    width: '40%',
    height: '100%',
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '27%',
  },
  // The floor fades into the page below it.
  end: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 110,
  },
})
