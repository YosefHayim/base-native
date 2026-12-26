import { OfflineOutbox } from 'base-native/offline-outbox'

import copy from '@/copy/offline-outbox.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function OfflineOutboxPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <OfflineOutbox />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
