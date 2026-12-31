import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  PunchCardHoles,
  PunchCardLeft,
  type PunchCardProps,
  PunchCardReward,
  PunchCardRoot,
  PunchCardTitle,
} from './punch-card-parts'

export type { PunchHole } from './punch-card-rules'
export type { PunchCardWords } from './punch-card-words'

export function PunchCard(settings: PunchCardProps) {
  const styles = useStyles(createStyles)

  return (
    <PunchCardRoot
      {...settings}
      cardStyle={styles.card}
      disabledStyle={styles.disabled}
      frameStyle={styles.frame}
      punchableStyle={styles.punchable}
    >
      <PunchCardTitle style={styles.title} />

      <PunchCardHoles
        emptyPlaceStyle={styles.emptyPlace}
        rowStyle={styles.row}
        style={styles.rows}
      />

      <View style={styles.foot}>
        <PunchCardLeft style={styles.left} />
        <PunchCardReward style={styles.reward} />
      </View>
    </PunchCardRoot>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: 380,
    },
    card: {
      gap: 14,
      padding: 20,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    punchable: {
      cursor: 'pointer',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    title: {
      color: design.primaryForeground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 24,
    },
    rows: {
      gap: 6,
      marginHorizontal: -4,
    },
    row: {
      flexDirection: 'row',
      gap: 6,
    },
    emptyPlace: {
      flex: 1,
      aspectRatio: 1,
    },
    foot: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    left: {
      color: design.primaryForeground,
      fontSize: 16,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    reward: {
      flexShrink: 1,
      color: design.primaryForeground,
      fontSize: 14,
      lineHeight: 20,
      opacity: 0.75,
    },
  })

  return styles
}

prepareStyles(createStyles)
