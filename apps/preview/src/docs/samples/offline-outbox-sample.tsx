import { OfflineOutbox, type OutboxItem } from 'base-native/offline-outbox'
import { StyleSheet } from 'react-native'

import copy from '@/copy/offline-outbox.json'

const SAMPLE_CHANGES: OutboxItem[] = [
  { id: 'order', title: copy.sampleTitle, state: 'sent' },
  { id: 'note', title: copy.sampleSecond, state: 'waiting' },
]

export function OfflineOutboxSample() {
  return (
    <OfflineOutbox items={SAMPLE_CHANGES} online={false} style={looks.card} />
  )
}

const looks = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
})
