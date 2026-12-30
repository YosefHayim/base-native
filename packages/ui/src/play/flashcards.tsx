import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { UndoIcon } from '../icons/single/undo-glyph'
import {
  FlashcardsCount,
  FlashcardsKnownBar,
  type FlashcardsProps,
  FlashcardsRoot,
  useUndoButton,
} from './flashcards-parts'

export type { Flashcard } from './flashcards-card'
export type { FlashcardAnswer, FlashcardProgress } from './flashcards-rules'
export { listCardsLeft, readProgress } from './flashcards-rules'

export function Flashcards(settings: FlashcardsProps) {
  const styles = useStyles(createStyles)

  return (
    <FlashcardsRoot {...settings} outsideStyle={styles.outside}>
      <View style={styles.heading}>
        <View style={styles.progress}>
          <FlashcardsCount style={styles.count} />
          <FlashcardsKnownBar
            comingBackStyle={styles.comingBack}
            knownStyle={styles.known}
            trackStyle={styles.track}
          />
        </View>

        <UndoButton />
      </View>
    </FlashcardsRoot>
  )
}

function UndoButton() {
  const { label, canPress, press } = useUndoButton()

  return (
    <Button
      disabled={canPress == false}
      entrance="none"
      icon={<UndoIcon height={20} width={20} />}
      label={label}
      onPress={press}
      size="icon"
      variant="ghost"
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 12,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    progress: {
      flex: 1,
      gap: 8,
    },
    count: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    track: {
      height: 6,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: 3,
      backgroundColor: design.secondary,
    },
    known: {
      backgroundColor: design.primary,
    },
    comingBack: {
      backgroundColor: design.primary,
      opacity: 0.32,
    },
  })

  return styles
}

prepareStyles(createStyles)
