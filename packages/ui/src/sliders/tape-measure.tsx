import { StyleSheet } from 'react-native'
import { drawInsideRing } from '../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { CASE_LONG, STAGE_ACROSS } from './tape-measure-drawing'
import {
  type TapeMeasureProps,
  TapeMeasureReadout,
  TapeMeasureRoot,
  TapeMeasureTape,
} from './tape-measure-parts'

export type { TapeMeasureLayout } from './tape-measure-drawing'

export function TapeMeasure(settings: TapeMeasureProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <TapeMeasureRoot
      {...settings}
      disabledStyle={styles.disabled}
      frameStyle={styles.bench}
      uprightFrameStyle={styles.uprightBench}
      uprightLength={UPRIGHT_LENGTH}
    >
      <TapeMeasureReadout
        figureStyle={styles.figure}
        style={styles.readout}
        unitStyle={styles.unit}
        uprightStyle={styles.sideReadout}
      />

      <TapeMeasureTape
        accent={design.primary}
        style={styles.stage}
        uprightStyle={styles.uprightStage}
      />
    </TapeMeasureRoot>
  )
}

const UPRIGHT_LENGTH = 340

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bench: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      paddingTop: 18,
      paddingBottom: 14,
      gap: 8,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      userSelect: 'none',
    },
    uprightBench: {
      flexDirection: 'row-reverse',
      justifyContent: 'center',
      paddingTop: 0,
      paddingBottom: 0,
      gap: 12,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    readout: {
      alignSelf: 'flex-end',
      alignItems: 'center',
    },
    sideReadout: {
      alignSelf: 'auto',
      justifyContent: 'center',
      width: 130,
      paddingBottom: CASE_LONG,
    },
    figure: {
      color: design.foreground,
      fontSize: 44,
      lineHeight: 52,
      fontWeight: '600',
      letterSpacing: -1.5,
      fontVariant: ['tabular-nums'],
    },
    // Hangs beside the figure, so it does not push the figure off the marker.
    unit: {
      position: 'absolute',
      start: '100%',
      bottom: 9,
      width: 64,
      marginStart: 6,
      color: design.mutedForeground,
      fontSize: design.titleSize,
      fontWeight: '500',
    },
    stage: {
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
      height: STAGE_ACROSS,
      cursor: 'pointer',
      ...scrollsUpAndDown,
    },
    uprightStage: {
      width: STAGE_ACROSS,
      height: UPRIGHT_LENGTH,
      ...neverScrolls,
    },
  })

  return styles
}

prepareStyles(createStyles)
