import { StyleSheet, View } from 'react-native'

import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'

interface PinnedShadeProps {
  pinnedWidth: number
}

// A soft shade where the columns are cut off. It says that more follow, also
// when a column happens to end exactly at the edge.
export function EdgeShade() {
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden pointerEvents="none" style={[looks.room, looks.atEnd]}>
      <View style={[looks.edge, looks.edgeAtEnd]} />
    </View>
  )
}

// The pinned columns lie above the ones that have slid behind them.
export function PinnedShade({ pinnedWidth }: PinnedShadeProps) {
  const looks = useLooks(describeLooks)

  if (pinnedWidth == 0) {
    return null
  }

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[looks.room, { start: pinnedWidth }]}
    >
      <View style={[looks.edge, looks.edgeAtStart]} />
    </View>
  )
}

const SHADE_WIDTH = 24

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
