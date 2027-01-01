import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/sort-deck.json'

// A still picture: the top card held on its way to Approve.
export function SortDeckCardPicture() {
  const topExpense = copy.showcaseExpenses[0]

  return (
    <View style={styles.deck}>
      <View style={[styles.card, styles.third]} />
      <View style={[styles.card, styles.second]} />

      <View style={[styles.card, styles.top]}>
        <Text style={styles.word}>{copy.showcaseSides.right}</Text>
        <Text style={styles.amount}>€218.40</Text>
        <Text numberOfLines={1} style={styles.line}>
          {topExpense?.merchant}
        </Text>
        <View style={styles.edge} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  deck: {
    width: 200,
    height: 140,
  },
  card: {
    position: 'absolute',
    width: 164,
    height: 112,
    left: 18,
    top: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderBottomWidth: 2,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    backgroundColor: design.card,
    boxShadow: '0 8px 18px rgba(0, 0, 0, 0.10)',
  },
  third: {
    transform: [{ translateY: 16 }, { scale: 0.9 }],
  },
  second: {
    transform: [{ translateY: 8 }, { scale: 0.95 }],
  },
  top: {
    padding: 14,
    gap: 4,
    transform: [{ translateX: 18 }, { translateY: -2 }, { rotate: '9deg' }],
  },
  word: {
    color: design.primaryInk,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  amount: {
    marginTop: 14,
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  edge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 3,
    backgroundColor: design.primaryInk,
  },
})
