import { VoiceOrb } from 'base-native/voice-orb'

import copy from '@/copy/voice-orb.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function VoiceOrbPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <VoiceOrb />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
