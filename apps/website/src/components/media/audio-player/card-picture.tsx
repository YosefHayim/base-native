import { StyleSheet, View } from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { tracks } from '@/sound/tracks'
import copy from './words.json'

const oneSpeed = [1]

export function AudioPlayerCardPicture() {
  return (
    <View style={styles.sample}>
      <AudioPlayer
        levels={tracks.umbrella.levels}
        position={19}
        words={{ positionInRecording: copy.sampleLabel }}
        seconds={tracks.umbrella.seconds}
        speeds={oneSpeed}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 208,
    alignSelf: 'center',
  },
})
