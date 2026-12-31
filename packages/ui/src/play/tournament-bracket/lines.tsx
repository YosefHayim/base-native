import type { ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { Down } from './tournament-bracket-match'

export const COLUMN_GAP = 24

type LineEnd = 'from-match' | 'to-match'

interface LevelLineProps {
  end: LineEnd
  down: Down
  matchWidth: number
  isFollowed: boolean
}

// The short level line beside a match.
export function LevelLine({
  end,
  down,
  matchWidth,
  isFollowed,
}: LevelLineProps) {
  const styles = useStyles(createStyles)
  let start = matchWidth

  if (end == 'to-match') {
    start = -COLUMN_GAP / 2
  }

  return (
    <Animated.View
      style={[
        styles.levelLine,
        isFollowed && styles.followedLine,
        { start, transform: [{ translateY: down }] },
      ]}
    />
  )
}

interface UprightLineProps {
  down: Down
  // How long it is, in rows.
  stretch: Down
  rowHeight: number
  isFollowed: boolean
}

// From the level line of a match to the middle between two of them. It is
// stretched and not drawn again, so a phone moves it without any work.
export function UprightLine({
  down,
  stretch,
  rowHeight,
  isFollowed,
}: UprightLineProps) {
  const styles = useStyles(createStyles)

  return (
    <Animated.View
      style={[
        styles.uprightLine,
        isFollowed && styles.followedLine,
        {
          height: rowHeight,
          top: -rowHeight / 2,
          transform: [{ translateY: down }, { scaleY: stretch }],
        },
      ]}
    />
  )
}

// Lines say nothing to a screen reader, and never take a finger.
export function BracketLines({ children }: { children: ReactNode }) {
  return (
    <View
      aria-hidden={true}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {children}
    </View>
  )
}

const LINE_WIDTH = 1.5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    levelLine: {
      position: 'absolute',
      top: -LINE_WIDTH / 2,
      width: COLUMN_GAP / 2,
      height: LINE_WIDTH,
      backgroundColor: design.border,
    },
    uprightLine: {
      position: 'absolute',
      start: -COLUMN_GAP / 2 - LINE_WIDTH / 2,
      width: LINE_WIDTH,
      backgroundColor: design.border,
    },
    followedLine: {
      zIndex: 1,
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
