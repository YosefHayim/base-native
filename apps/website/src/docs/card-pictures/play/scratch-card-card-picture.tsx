import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { ScratchCard } from 'touchmade/scratch-card'

import copy from '@/copy/scratch-card.json'

export function ScratchCardCardPicture() {
  return (
    <ScratchCard
      defaultScratch={HALF_SCRATCHED}
      label={copy.scratchLabel}
      words={{ reveal: copy.revealLabel }}
      style={styles.card}
    >
      <Text style={styles.big}>{copy.sampleBig}</Text>
      <Text style={styles.small}>{copy.sampleSmall}</Text>
    </ScratchCard>
  )
}

const HALF_SCRATCHED = [
  { x: 0.14, y: 0.42 },
  { x: 0.5, y: 0.3 },
  { x: 0.84, y: 0.34 },
  { x: 0.3, y: 0.52 },
  { x: 0.8, y: 0.56 },
  { x: 0.34, y: 0.7 },
  { x: 0.56, y: 0.7 },
]

const styles = StyleSheet.create({
  card: {
    width: 200,
    minHeight: 132,
    alignSelf: 'center',
  },
  big: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  small: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
