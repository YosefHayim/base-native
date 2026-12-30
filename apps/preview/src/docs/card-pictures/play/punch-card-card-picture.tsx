import { StyleSheet } from 'react-native'
import { PunchCard } from 'touchmade/punch-card'

import copy from '@/copy/punch-card.json'

export function PunchCardCardPicture() {
  return (
    <PunchCard
      defaultValue={2}
      reward={copy.showcaseReward}
      style={styles.card}
      title={copy.showcaseCard}
      total={5}
    />
  )
}

const styles = StyleSheet.create({
  card: {
    width: 216,
    alignSelf: 'center',
  },
})
