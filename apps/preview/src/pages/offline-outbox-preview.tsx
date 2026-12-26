import { OfflineOutbox, type OutboxItem } from 'base-native/offline-outbox'

import copy from '@/copy/offline-outbox.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const WAITING_CHANGES: OutboxItem[] = [
  { id: 'note', title: 'Delivery note 318', state: 'waiting' },
  { id: 'photo', title: 'Photo of the parcel', state: 'waiting' },
  { id: 'signature', title: 'Signature of I. Costa', state: 'waiting' },
]

const FAILED_CHANGES: OutboxItem[] = [
  { id: 'order', title: 'Order for table 6', state: 'sent' },
  { id: 'tip', title: 'Tip of 4.50', state: 'failed' },
]

const SENT_CHANGES: OutboxItem[] = [
  { id: 'hours', title: 'Hours for Tuesday', state: 'sent' },
  { id: 'receipt', title: 'Fuel receipt', state: 'sent' },
]

export function OfflineOutboxPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.listApi} name={copy.listName} span="half">
          <OfflineOutbox items={WAITING_CHANGES} online={false} />
        </SampleCase>

        <SampleCase api={copy.barApi} name={copy.barName} span="half">
          <OfflineOutbox items={WAITING_CHANGES} layout="bar" online={false} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <OfflineOutbox items={FAILED_CHANGES} online />
        </SampleCase>

        <SampleCase api={copy.sentApi} name={copy.sentName} span="half">
          <OfflineOutbox items={SENT_CHANGES} online />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
