import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'

interface PinnedShadeProps {
  pinnedWidth: number
}

// A soft shade where the columns are cut off. It says that more follow, also
// when a column happens to end exactly at the edge.
export function EdgeShade() {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden pointerEvents="none" style={[styles.room, styles.atEnd]}>
      <View style={[styles.edge, styles.edgeAtEnd]} />
    </View>
  )
}

// The pinned columns lie above the ones that have slid behind them.
export function PinnedShade({ pinnedWidth }: PinnedShadeProps) {
  const styles = useStyles(createStyles)

  if (pinnedWidth == 0) {
    return null
  }

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[styles.room, { start: pinnedWidth }]}
    >
      <View style={[styles.edge, styles.edgeAtStart]} />
    </View>
  )
}

const SHADE_WIDTH = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Keeps the shade on the side of the columns that move.
    room: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      zIndex: 4,
      width: SHADE_WIDTH,
      overflow: 'hidden',
    },
    atEnd: {
      end: 0,
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
      // Half a letter fades into the table before the shade falls over it. In
      // the dark the fading alone shows the edge.
      boxShadow: `0 0 14px 3px rgba(0, 0, 0, 0.18), 0 0 9px 7px ${design.background}`,
    },
    edgeAtStart: {
      start: -1,
    },
    edgeAtEnd: {
      end: -1,
    },
  })

  return styles
}

prepareStyles(createStyles)
