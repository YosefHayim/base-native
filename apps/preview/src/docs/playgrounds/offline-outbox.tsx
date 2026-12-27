import { OfflineOutbox } from 'base-native/offline-outbox'

import copy from '@/copy/offline-outbox.json'

import { createPlayground } from '../playground-section/playground'

const outboxWidth = { width: 320, maxWidth: '100%' } as const

export const offlineOutboxPlayground = createPlayground({
  control: OfflineOutbox,
  apiRows: copy.api,
  dataTypes: { items: 'OutboxItem[]' },
  importsByPath: {
    'base-native/offline-outbox': { OfflineOutbox },
  },
  start: (
    <OfflineOutbox
      items={[
        { id: 'order', title: 'Order 2041', state: 'sent' },
        { id: 'note', title: 'Delivery note', state: 'waiting' },
        { id: 'photo', title: 'Photo of the door', state: 'failed' },
      ]}
      online={false}
      style={outboxWidth}
    />
  ),
})
