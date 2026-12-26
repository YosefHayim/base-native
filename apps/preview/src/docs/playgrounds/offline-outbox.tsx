import { OfflineOutbox } from 'base-native/offline-outbox'

import copy from '@/copy/offline-outbox.json'

import { createPlayground } from '../playground-section/playground'

export const offlineOutboxPlayground = createPlayground({
  control: OfflineOutbox,
  apiRows: copy.api,
  importsByPath: {
    'base-native/offline-outbox': { OfflineOutbox },
  },
  start: <OfflineOutbox />,
})
