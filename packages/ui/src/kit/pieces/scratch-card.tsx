import { StyleSheet } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { ScratchCard } from 'touchmade/scratch-card'
import { Text } from 'touchmade/text'

export function ScratchCardPiece() {
  const { foreground } = useDesign()

  return (
    <ScratchCard
      label="Scratch to see your gift"
      words={{ reveal: 'Show my gift' }}
    >
      <Text style={[styles.gift, { color: foreground }]}>10% off today</Text>
    </ScratchCard>
  )
}

const styles = StyleSheet.create({
  gift: {
    fontSize: 24,
    fontWeight: '700',
  },
})
