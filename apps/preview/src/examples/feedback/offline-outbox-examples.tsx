import { OfflineOutbox, type OutboxItem } from 'touchmade/offline-outbox'

import copy from '@/copy/offline-outbox.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function OfflineOutboxExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <OfflineOutbox items={WAITING_CHANGES} online={false} />
        </ExampleCase>

        <ExampleCase api={copy.barApi} name={copy.barName} span="half">
          <OfflineOutbox items={WAITING_CHANGES} layout="bar" online={false} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <OfflineOutbox items={FAILED_CHANGES} online />
        </ExampleCase>

        <ExampleCase api={copy.sentApi} name={copy.sentName} span="half">
          <OfflineOutbox items={SENT_CHANGES} online />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
