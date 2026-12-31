import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import type { Flashcard } from './flashcards-card'
import {
  countMisses,
  type FlashcardAnswer,
  readProgress,
} from './flashcards-rules'
import type { FlashcardsWords } from './flashcards-words'

interface FlashcardsFinishProps {
  cards: readonly Flashcard[]
  answers: readonly FlashcardAnswer[]
  words: FlashcardsWords
  onPractice: (ids: readonly string[]) => void
  onStartOver: () => void
}

// The end of a deck shows what is worth another look, not only that it is over.
export function FlashcardsFinish({
  cards,
  answers,
  words,
  onPractice,
  onStartOver,
}: FlashcardsFinishProps) {
  const styles = useStyles(createStyles)
  const cardIds = cards.map(function readId(card) {
    return card.id
  })
  const { total, knownAtOnce, hardIds } = readProgress(cardIds, answers)
  const hardCards = hardIds.slice(0, MOST_ROWS).flatMap(function findCard(id) {
    return cards.filter(function hasSameId(card) {
      return card.id == id
    })
  })

  function practiceHardCards() {
    onPractice(hardIds)
  }

  return (
    <View style={styles.outside}>
      <View style={styles.words}>
        <Text aria-level={3} role="heading" style={styles.title}>
          {words.finished(total)}
        </Text>
        <Text style={styles.line}>{words.knownAtOnce(knownAtOnce)}</Text>
      </View>

      {hardCards.length > 0 && (
        <View style={styles.rows}>
          {hardCards.map(function showHardCard(card) {
            return (
              <View key={card.id} style={styles.row}>
                <View style={styles.sides}>
                  <Text numberOfLines={1} style={styles.front}>
                    {card.front}
                  </Text>
                  <Text numberOfLines={1} style={styles.line}>
                    {card.back}
                  </Text>
                </View>
                <Text style={styles.misses}>
                  {words.missed(countMisses(card.id, answers))}
                </Text>
              </View>
            )
          })}
        </View>
      )}

      <View style={styles.buttons}>
        {hardIds.length > 0 && (
          <Button
            entrance="none"
            label={words.practiceHard(hardIds.length)}
            onPress={practiceHardCards}
            size="lg"
          />
        )}
        <Button
          entrance="none"
          label={words.startOver}
          onPress={onStartOver}
          size="lg"
          variant="outline"
        />
      </View>
    </View>
  )
}

const MOST_ROWS = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      gap: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    words: {
      gap: 4,
    },
    title: {
      color: design.foreground,
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    rows: {
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    row: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    sides: {
      flexShrink: 1,
    },
    front: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '500',
    },
    misses: {
      flexShrink: 0,
      color: design.mutedForeground,
      fontSize: 13,
    },
    buttons: {
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
