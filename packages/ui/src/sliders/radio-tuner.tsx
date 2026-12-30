import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  RadioTunerLamp,
  type RadioTunerProps,
  RadioTunerReadout,
  RadioTunerRoot,
  RadioTunerStrip,
} from './radio-tuner-parts'

export type { RadioTunerOption, RadioTunerProps } from './radio-tuner-parts'

export function RadioTuner(settings: RadioTunerProps) {
  const styles = useStyles(createStyles)

  return (
    <RadioTunerRoot
      {...settings}
      disabledStyle={styles.disabled}
      frameStyle={styles.frame}
      glassStyle={styles.glass}
      windowStyle={styles.window}
    >
      <RadioTunerLamp />
      <RadioTunerReadout quietStyle={styles.quiet} style={styles.readout} />
      <RadioTunerStrip />
    </RadioTunerRoot>
  )
}

// The strip lies a little behind the glass, so the frame throws a soft shadow in.
const GLASS_EDGE =
  'inset 0 1px 4px rgba(0, 0, 0, 0.16), inset 0 0 0 1px rgba(127, 127, 127, 0.22)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    window: {
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    glass: {
      overflow: 'hidden',
      paddingTop: 20,
      paddingBottom: 14,
      gap: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: GLASS_EDGE,
      pointerEvents: 'none',
    },
    readout: {
      alignItems: 'stretch',
      paddingHorizontal: 16,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
