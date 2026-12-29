import { StyleSheet, View } from 'react-native'
import { WaveProgress } from 'touchmade/wave-progress'

export function WaveProgressCardPicture() {
  return (
    <View style={looks.lines}>
      <WaveProgress size="lg" value={68} />
      <WaveProgress paused size="lg" value={40} />
    </View>
  )
}

const looks = StyleSheet.create({
  lines: {
    width: 200,
    alignSelf: 'center',
    gap: 22,
  },
})
