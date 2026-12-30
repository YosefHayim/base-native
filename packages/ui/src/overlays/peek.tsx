import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { PeekBlock, type PeekProps } from './peek-parts'

// Hidden words. A lens shows a little of them, and a press shows them all.
export function Peek(settings: PeekProps) {
  const styles = useStyles(createStyles)

  return (
    <PeekBlock
      {...settings}
      blockStyle={styles.block}
      wordStyle={styles.words}
      revealMilliseconds={REVEAL_MILLISECONDS}
    />
  )
}

const REVEAL_MILLISECONDS = 420

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    block: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
    },
    // A textStyle given to Peek wins over this.
    words: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
  })

  return styles
}

prepareStyles(createStyles)
