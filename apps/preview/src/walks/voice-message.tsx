import { StyleSheet } from 'react-native'
import { VoiceNote } from 'touchmade/voice-note'

import type { SentFile } from './file-rules'
import { useSoundPlayer } from './use-sound-player'

interface VoiceMessageProps {
  file: SentFile
}

// A sent voice note, played from where it was cut.
export function VoiceMessage({ file }: VoiceMessageProps) {
  const { address, levels = [], seconds = 0, startsAt = 0 } = file
  const sound = useSoundPlayer({
    address,
    start: startsAt,
    end: startsAt + seconds,
  })

  return (
    <VoiceNote
      layout="note"
      levels={levels}
      playing={sound.isPlaying}
      position={sound.position - startsAt}
      seconds={seconds}
      style={looks.note}
      onPlayingChange={function playOrPause(isPlaying) {
        if (isPlaying) {
          sound.play()
          return
        }

        sound.pause()
      }}
      onSeek={function moveInNote(place) {
        sound.moveTo(startsAt + place)
      }}
    />
  )
}

const looks = StyleSheet.create({
  note: {
    width: 256,
    maxWidth: '100%',
    paddingEnd: 14,
  },
})
