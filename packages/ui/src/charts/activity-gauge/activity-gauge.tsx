import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  ActivityGaugeDrawing,
  ActivityGaugeNames,
  type ActivityGaugeProps,
  ActivityGaugeRings,
  ActivityGaugeRoot,
  ActivityGaugeWords,
} from './activity-gauge-parts'

export type { ActivityGaugeSize } from './activity-gauge-parts'
export type { ActivityGaugeRing } from './activity-gauge-rules'

// How big the gauge wants to be, how thick a ring is, the height of the row of
// a name, and the size of its letters.
const GAUGE_SIZES = {
  xs: { usualSide: 220, stroke: 8, usualPitch: 16, nameSize: 12 },
  sm: { usualSide: 260, stroke: 9, usualPitch: 18, nameSize: 13 },
  md: { usualSide: 300, stroke: 10, usualPitch: 20, nameSize: 14 },
  lg: { usualSide: 340, stroke: 12, usualPitch: 22, nameSize: 14 },
}

const NAME_GAP = 6
const WORDS_SHARE_OF_INNER_WIDTH = 0.8

// Every ring starts beside its own name, so nobody has to match colors.
export function ActivityGauge(settings: ActivityGaugeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const size = settings.size ?? 'md'
  let titleSize = design.pageTitleSize

  if (size == 'xs' || size == 'sm') {
    titleSize = design.titleSize
  }

  return (
    <ActivityGaugeRoot
      {...settings}
      boxStyle={[styles.place, settings.style]}
      gaugeStyle={styles.gauge}
      measures={GAUGE_SIZES[size]}
      nameGap={NAME_GAP}
      widthLineStyle={styles.widthLine}
      wordsShare={WORDS_SHARE_OF_INNER_WIDTH}
    >
      <ActivityGaugeDrawing style={styles.drawing}>
        <ActivityGaugeRings
          mirroredStyle={styles.mirrored}
          ringColor={design.chosenControl}
          style={styles.rings}
          trackColor={design.border}
        />
        <ActivityGaugeWords
          descriptionStyle={styles.description}
          style={styles.words}
          titleSize={titleSize}
          titleStyle={styles.title}
        />
      </ActivityGaugeDrawing>

      <ActivityGaugeNames
        amountStyle={styles.amount}
        labelStyle={styles.label}
        rowStyle={styles.name}
      />
    </ActivityGaugeRoot>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      maxWidth: '100%',
    },
    widthLine: {
      maxWidth: '100%',
      height: 0,
    },
    // Wider than its rings when a name is long, and never wider than its place.
    gauge: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    // It fits a narrow place before that place has been measured.
    drawing: {
      position: 'absolute',
      end: 0,
      maxWidth: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    rings: {
      width: '100%',
      height: '100%',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    words: {
      position: 'absolute',
      alignItems: 'center',
    },
    title: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    name: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.captionGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontWeight: '500',
    },
    amount: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
