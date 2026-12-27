import { AudioPlayer } from 'base-native/audio-player'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/audio-player.json'
import { drawSpeechLevels } from '@/pages/audio-player-levels'

const oneSpeed = [1]
const levels = drawSpeechLevels(140)

export function AudioPlayerSample() {
  return (
    <View style={looks.sample}>
      <AudioPlayer
        levels={levels}
        position={96}
        positionLabel={copy.sampleLabel}
        seconds={214}
        speeds={oneSpeed}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 208,
    alignSelf: 'center',
  },
})
