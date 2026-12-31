import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { PageLineTrack } from './page-line-parts'
import type { WelcomeTurns } from './welcome-pages-parts'
import { useWelcomeWords, type WelcomeWords } from './welcome-screen-words'

interface PageLineProps {
  pageCount: number
  // The same as the pages have: useWelcomeTurns(pages.length).
  turns: WelcomeTurns
  words?: Partial<WelcomeWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The line that fills as the welcome pages turn. One page needs none.
export function PageLine({
  pageCount,
  turns,
  words: passedWords,
  style,
}: PageLineProps) {
  const styles = useStyles(createStyles)
  const words = useWelcomeWords(passedWords)

  if (pageCount <= 1) {
    return null
  }

  return (
    <PageLineTrack
      fillStyle={styles.filledLine}
      label={words.progress}
      pageCount={pageCount}
      rightToLeftFillStyle={styles.filledFromRight}
      style={[styles.turnLine, style]}
      turns={turns}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    turnLine: {
      height: 3,
      marginBottom: 24,
      overflow: 'hidden',
      borderRadius: 1.5,
      backgroundColor: design.border,
    },
    filledLine: {
      flex: 1,
      borderRadius: 1.5,
      backgroundColor: design.primary,
      transformOrigin: 'left center',
    },
    filledFromRight: {
      transformOrigin: 'right center',
    },
  })

  return styles
}

prepareStyles(createStyles)
