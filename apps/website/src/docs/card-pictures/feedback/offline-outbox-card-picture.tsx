import { StyleSheet } from 'react-native'
import { OfflineOutbox, type OutboxItem } from 'touchmade/offline-outbox'

import copy from '@/copy/offline-outbox.json'

const CARD_PICTURE_CHANGES: OutboxItem[] = [
  { id: 'order', title: copy.sampleTitle, state: 'sent' },
  { id: 'note', title: copy.sampleSecond, state: 'waiting' },
]

export function OfflineOutboxCardPicture() {
  return (
    <OfflineOutbox
      items={CARD_PICTURE_CHANGES}
      online={false}
      style={styles.card}
    />
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
})
