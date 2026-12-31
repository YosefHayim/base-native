import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  WaveBar,
  type WaveMeasures,
  type WaveProgressProps,
  type WaveProgressSize,
} from './wave-progress-parts'

export type { WaveProgressSize } from './wave-progress-parts'

export function WaveProgress({
  size = 'md',
  style,
  ...settings
}: WaveProgressProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <WaveBar
      {...settings}
      measures={MEASURES[size]}
      color={design.primary}
      style={[styles.outside, style]}
      trackStyle={styles.track}
    />
  )
}

// How thick the line is, how high its waves are, and how long one wave is.
const MEASURES: Readonly<Record<WaveProgressSize, WaveMeasures>> = {
  sm: { thickness: 3, waveHeight: 2.2, waveLength: 22 },
  md: { thickness: 4, waveHeight: 3.4, waveLength: 32 },
  lg: { thickness: 7, waveHeight: 5.5, waveLength: 48 },
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    // What is still to do.
    track: {
      position: 'absolute',
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
