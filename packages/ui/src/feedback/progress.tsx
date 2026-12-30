import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { EntrancePreset } from '../motion/entrance'
import { ProgressBar } from './progress-parts'

export { clampProgress, readFillShift } from './progress-parts'

interface ProgressProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value: number | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Progress({ style, ...settings }: ProgressProps) {
  const styles = useStyles(createStyles)

  return (
    <ProgressBar
      {...settings}
      fillStyle={styles.fill}
      measureStyle={styles.measure}
      style={[styles.track, style]}
    />
  )
}

const TRACK_HEIGHT = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      width: '100%',
      height: TRACK_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    // Fills the track, so a height or color from `style` still shows.
    measure: {
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    fill: {
      width: '100%',
      height: '100%',
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
