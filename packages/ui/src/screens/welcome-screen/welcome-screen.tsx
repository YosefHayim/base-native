import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { PageLine } from '../page-line/page-line'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { WelcomeButtons } from '../welcome-buttons'
import { useWelcomeTurns, type WelcomePage } from '../welcome-pages/parts'
import { WelcomePages } from '../welcome-pages/welcome-pages'
import type { WelcomeWords } from './words'

export type { WelcomePage } from '../welcome-pages/parts'
export type { WelcomeWords } from './words'

interface WelcomeScreenProps {
  // One to four. Both buttons are there from the first one.
  pages: readonly WelcomePage[]
  words?: Partial<WelcomeWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onStart: () => void
  onSignIn?: (() => void) | undefined
}

export function WelcomeScreen({
  pages,
  words,
  insets = NO_INSETS,
  style,
  onStart,
  onSignIn,
}: WelcomeScreenProps) {
  const styles = useStyles(createStyles)
  // The pages and the line under them turn together.
  const turns = useWelcomeTurns(pages.length)

  // Each line below is one area. To take an area out, delete it.
  return (
    <View
      style={[styles.screen, { paddingTop: insets.top }, style]}
      onKeyDown={turns.turnWithArrows}
    >
      <WelcomePages pages={pages} turns={turns} />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PageLine pageCount={pages.length} turns={turns} words={words} />

        <WelcomeButtons words={words} onSignIn={onSignIn} onStart={onStart} />
      </View>
    </View>
  )
}

const SIDE_GAP = 24
const WIDEST_CONTENT = 440

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    footer: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 4,
      paddingHorizontal: SIDE_GAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
