import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  TrendLineChange,
  TrendLinePlot,
  type TrendLineProps,
  TrendLineRoot,
} from './trend-line-parts'

export type { TrendLineSize } from './trend-line-parts'

const PLOTS = {
  sm: { width: 48, height: 18, pad: 3, peak: 1 },
  md: { width: 72, height: 28, pad: 4, peak: 1 },
  lg: { width: 132, height: 48, pad: 4, peak: 1 },
}

const POINT_SIDE = 6
const MARK_SIDE = 10

export function TrendLine(settings: TrendLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const size = settings.size ?? 'md'

  return (
    <TrendLineRoot
      {...settings}
      boxStyle={[styles.frame, settings.style]}
      mirroredStyle={styles.mirrored}
      plot={PLOTS[size]}
      rowStyle={styles.row}
      toneColors={{
        good: design.foreground,
        bad: design.destructive,
        neutral: design.mutedForeground,
      }}
    >
      <TrendLinePlot
        dotStyle={styles.dot}
        pointSide={POINT_SIDE}
        pointStyle={styles.point}
        ringStyle={styles.ring}
        startColor={design.mutedForeground}
        startStyle={styles.startLevel}
      />

      <TrendLineChange
        markSide={MARK_SIDE}
        style={styles.change}
        wordsStyle={[styles.changeWords, size == 'sm' && styles.smallWords]}
      />
    </TrendLineRoot>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    startLevel: {
      position: 'absolute',
      top: 0,
      left: 0,
    },
    point: {
      position: 'absolute',
      width: POINT_SIDE,
      height: POINT_SIDE,
    },
    dot: {
      width: POINT_SIDE,
      height: POINT_SIDE,
      borderRadius: POINT_SIDE / 2,
      backgroundColor: design.primaryInk,
    },
    ring: {
      position: 'absolute',
    },
    change: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    changeWords: {
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    smallWords: {
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
