import { design } from 'base-native/design'
import { ExpandingCard } from 'base-native/expanding-card'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/expanding-card.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

export function ExpandingCardSample() {
  const { peaks } = copy.walks

  return (
    <ExpandingCard
      picture={<MadeiraPicture place="peaks" />}
      ratio={1.9}
      style={looks.card}
      title={peaks.title}
    >
      <Text style={looks.words}>{peaks.lead}</Text>
    </ExpandingCard>
  )
}

const looks = StyleSheet.create({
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
