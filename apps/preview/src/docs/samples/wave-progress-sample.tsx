import { WaveProgress } from 'base-native/wave-progress'
import { StyleSheet, View } from 'react-native'

export function WaveProgressSample() {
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
