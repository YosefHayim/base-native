import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { ExpandingCard } from 'touchmade/expanding-card'

import copy from '@/copy/expanding-card.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function ExpandingCardCardPicture() {
  const { peaks } = copy.walks

  return (
    <ExpandingCard
      picture={<MadeiraPicture place="peaks" />}
      ratio={1.9}
      style={styles.card}
      title={peaks.title}
    >
      <Text style={styles.words}>{peaks.lead}</Text>
    </ExpandingCard>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
  words: {
    color: design.foreground,
    fontSize: 17,
    lineHeight: 26,
  },
})
