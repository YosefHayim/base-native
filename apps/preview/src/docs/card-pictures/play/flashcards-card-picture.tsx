import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import copy from '@/copy/flashcards.json'

// A still picture: a card on its way to the known ones.
export function FlashcardsCardPicture() {
  const [card] = copy.showcaseCards

  return (
    <View style={looks.deck}>
      <View style={[looks.card, looks.third]} />
      <View style={[looks.card, looks.second]} />

      <View style={[looks.card, looks.top]}>
        <Text style={looks.question}>{card?.front}</Text>
        <Text style={looks.answer}>{card?.back}</Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  deck: {
    width: 200,
    height: 146,
  },
  card: {
    position: 'absolute',
    top: 6,
    left: 20,
    width: 160,
    height: 116,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    backgroundColor: design.card,
    boxShadow: design.panelShadow,
  },
  third: {
    transform: [{ translateY: 20 }, { scale: 0.88 }],
  },
  second: {
    transform: [{ translateY: 10 }, { scale: 0.94 }],
  },
  top: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    transform: [{ translateX: 14 }, { rotate: '5deg' }],
  },
  question: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  answer: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
})
