import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  SortDeckButtons,
  SortDeckCount,
  type SortDeckProps,
  SortDeckRoot,
  SortDeckStage,
  SortDeckUndo,
} from './sort-deck-parts'

export type { SortDeckItem } from './sort-deck-parts'
export type {
  SortDeckDecision,
  SortDeckSide,
  SortDeckSides,
} from './sort-deck-rules'

export function SortDeck(settings: SortDeckProps) {
  const styles = useStyles(createStyles)

  return (
    <SortDeckRoot {...settings} outsideStyle={styles.outside}>
      <SortDeckStage emptyStyle={styles.empty} style={styles.stage} />

      <View style={styles.status}>
        <SortDeckCount style={styles.count} />
        <SortDeckUndo
          style={styles.undo}
          textStyle={styles.undoText}
          unusableStyle={styles.faded}
        />
      </View>

      <SortDeckButtons
        buttonStyle={styles.button}
        mainButtonStyle={styles.mainButton}
        mainTextStyle={styles.mainText}
        pressedStyle={styles.pressed}
        style={styles.buttons}
        textStyle={styles.buttonText}
        unflippedStyle={styles.unflipped}
        unusableStyle={styles.faded}
      />
    </SortDeckRoot>
  )
}

// Room under the top card for the edges of the two below it.
const EDGES_HEIGHT = 18

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 10,
    },
    stage: {
      marginBottom: EDGES_HEIGHT,
      borderRadius: design.radiusExtraLarge,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.secondary,
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    count: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    undo: {
      minHeight: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    undoText: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    unflipped: {
      flexDirection: 'row-reverse',
    },
    button: {
      // Each button is as wide as its word needs, then they share the rest.
      flexGrow: 1,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    mainButton: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    pressed: {
      opacity: 0.8,
    },
    faded: {
      opacity: design.disabledOpacity,
    },
    buttonText: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    mainText: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
