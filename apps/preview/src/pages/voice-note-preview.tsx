import { VoiceNote } from 'base-native/voice-note'

import copy from '@/copy/voice-note.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function VoiceNotePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.recorderApi} name={copy.recorderName} span="half">
          <VoiceNote levels={[]} seconds={0} />
        </SampleCase>

        <SampleCase api={copy.reviewApi} name={copy.reviewName} span="half">
          <VoiceNote
            defaultState="review"
            levels={copy.showcaseLevels}
            seconds={12}
          />
        </SampleCase>

        <SampleCase api={copy.noteApi} name={copy.noteName} span="half">
          <VoiceNote layout="note" levels={copy.showcaseLevels} seconds={14} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
