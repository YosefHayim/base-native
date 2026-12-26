import { VoiceNote } from 'base-native/voice-note'

import copy from '@/copy/voice-note.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function VoiceNotePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <VoiceNote />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
