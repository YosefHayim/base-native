import { VoiceNote } from 'base-native/voice-note'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/voice-note.json'

export function VoiceNoteSample() {
  return (
    <View style={looks.sample}>
      <VoiceNote
        defaultState="review"
        levels={copy.showcaseLevels}
        position={5}
        seconds={12}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 220,
    alignSelf: 'center',
  },
})
