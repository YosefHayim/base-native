import { StyleSheet } from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  SourcePeekChip,
  SourcePeekInSentence,
  type SourcePeekProps,
  useSourcePeek,
} from './source-peek-parts'

export type { PeekSource } from './source-peek-card'

export function SourcePeek(settings: SourcePeekProps) {
  const { label, style } = settings
  const styles = useStyles(createStyles)
  const peek = useSourcePeek(settings)

  return (
    <SourcePeekInSentence
      peek={peek}
      placeStyle={styles.place}
      spokenNameStyle={styles.spokenName}
      style={style}
    >
      <SourcePeekChip
        peek={peek}
        style={[styles.chip, peek.isOpen && styles.litChip]}
        touchMargin={TOUCH_MARGIN}
      >
        <Text
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={[styles.number, peek.isOpen && styles.litNumber]}
        >
          {label}
        </Text>
      </SourcePeekChip>
    </SourcePeekInSentence>
  )
}

const TOUCH_MARGIN = 14
const LETTER_HEIGHT = 11
const CHIP_HEIGHT = 16

function createStyles(design: Design) {
  const overhang = (LETTER_HEIGHT - CHIP_HEIGHT) / 2

  const styles = StyleSheet.create({
    // As high as a capital letter, so the line keeps its height. The chip hangs
    // over it evenly.
    place: {
      height: LETTER_HEIGHT,
    },
    chip: {
      minWidth: CHIP_HEIGHT,
      height: CHIP_HEIGHT,
      marginVertical: overhang,
      paddingHorizontal: 5,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CHIP_HEIGHT / 2,
      backgroundColor: design.secondary,
      ...drawInsideRing(CHIP_HEIGHT / 2, 2),
    },
    litChip: {
      backgroundColor: design.primary,
      outlineColor: design.primaryForeground,
    },
    number: {
      color: design.secondaryForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: 0,
      lineHeight: CHIP_HEIGHT,
      textAlign: 'center',
      writingDirection: 'ltr',
    },
    litNumber: {
      color: design.primaryForeground,
    },
    // VoiceOver reads a sentence as one piece and finds only the buttons that
    // are words in it. These are the words of the drawn number.
    spokenName: {
      color: design.transparent,
      fontSize: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
