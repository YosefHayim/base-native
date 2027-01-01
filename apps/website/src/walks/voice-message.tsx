import { StyleSheet } from 'react-native'
import { VoiceNote } from 'touchmade/voice-note'

import { useSoundPart } from '@/sound/use-sound-part'

import type { SentFile } from './file-rules'

interface VoiceMessageProps {
  file: SentFile
}

// A sent voice note, played from where it was cut.
export function VoiceMessage({ file }: VoiceMessageProps) {
  const { address, levels = [], seconds = 0, startsAt = 0 } = file
  const end = startsAt + seconds
  const track = { address, levels, seconds: end }
  const sound = useSoundPart({ track, start: startsAt, end })

  return (
    <VoiceNote
      layout="note"
      levels={levels}
      playing={sound.isPlaying}
      position={sound.position - startsAt}
      seconds={seconds}
      style={styles.note}
      onPlayingChange={sound.setIsPlaying}
      onSeek={function moveInNote(place) {
        sound.setPosition(startsAt + place)
      }}
    />
  )
}

const styles = StyleSheet.create({
  note: {
    width: 256,
    maxWidth: '100%',
    paddingEnd: 14,
  },
})
