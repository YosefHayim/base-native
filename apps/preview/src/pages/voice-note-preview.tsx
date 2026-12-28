import { useState } from 'react'
import { VoiceNote } from 'touchmade/voice-note'

import copy from '@/copy/voice-note.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { tracks } from '@/sound/tracks'
import { useSoundPart } from '@/sound/use-sound-part'

const { whistledNote } = tracks
const wholeNote = { start: 0, end: whistledNote.seconds }

export function VoiceNotePreview() {
  const [trim, setTrim] = useState(wholeNote)
  const review = useSoundPart({ track: whistledNote, ...trim })
  const received = useSoundPart({ track: whistledNote, ...wholeNote })

  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.recorderApi} name={copy.recorderName} span="half">
          <VoiceNote levels={[]} seconds={0} />
        </SampleCase>

        <SampleCase api={copy.reviewApi} name={copy.reviewName} span="half">
          <VoiceNote
            defaultState="review"
            levels={whistledNote.levels}
            onPlayingChange={review.setIsPlaying}
            onSeek={review.setPosition}
            onTrimChange={setTrim}
            playing={review.isPlaying}
            position={review.position}
            seconds={whistledNote.seconds}
          />
        </SampleCase>

        <SampleCase api={copy.noteApi} name={copy.noteName} span="half">
          <VoiceNote
            layout="note"
            levels={whistledNote.levels}
            onPlayingChange={received.setIsPlaying}
            onSeek={received.setPosition}
            playing={received.isPlaying}
            position={received.position}
            seconds={whistledNote.seconds}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
