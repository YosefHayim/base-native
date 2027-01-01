import { StyleSheet, View } from 'react-native'
import { VoiceNote } from 'touchmade/voice-note'

import { tracks } from '@/sound/tracks'

export function VoiceNoteCardPicture() {
  return (
    <View style={styles.sample}>
      <VoiceNote
        defaultState="review"
        levels={tracks.whistledNote.levels}
        position={5}
        seconds={tracks.whistledNote.seconds}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 220,
    alignSelf: 'center',
  },
})
