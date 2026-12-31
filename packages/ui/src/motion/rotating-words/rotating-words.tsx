import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  type RotatingWordsProps,
  RotatingWordsRoot,
} from './rotating-words-parts'

export type {
  RotatingWordsAlign,
  RotatingWordsEffect,
  RotatingWordsSize,
} from './rotating-words-parts'

export function RotatingWords(settings: RotatingWordsProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <RotatingWordsRoot
      {...settings}
      changingInkStyle={styles.changingInk}
      frameStyle={styles.frame}
      inkStyle={styles.ink}
      letterHeights={{
        sm: design.labelSize,
        md: design.bodySize,
        lg: design.pageTitleSize,
      }}
      letterStyles={{
        sm: styles.lettersSmall,
        md: styles.lettersMedium,
        lg: styles.lettersLarge,
      }}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    ink: {
      color: design.foreground,
    },
    // The word that changes.
    changingInk: {
      color: design.primaryInk,
    },
    lettersSmall: {
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
  })

  return styles
}

prepareStyles(createStyles)
