import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Badge } from '../words-and-labels/badge'
import { Text } from '../words-and-labels/text'
import {
  FunnelBands,
  type FunnelChartProps,
  type FunnelChartState,
  FunnelDetails,
  FunnelPlate,
  FunnelStepPress,
  useFunnelChart,
} from './funnel-chart-parts'
import { type MeasuredStep, writeShare } from './funnel-chart-steps'

export type { FunnelStep } from './funnel-chart-steps'

const STEP_HEIGHT = 48
const GAP_HEIGHT = 22
const BAND_INSET = 4
const BAND_CORNER = 5
// A step that nobody reached is still there.
const THINNEST_BAND = 2
const NECK_STRENGTH = 0.14
const PLATE_MILLISECONDS = 260
const STEP_TOUCH_MARGIN = { top: 6, bottom: 6 }
const WORDS_WIDTH = '36%'

const MEASURES = {
  stepHeight: STEP_HEIGHT,
  gapHeight: GAP_HEIGHT,
  bandInset: BAND_INSET,
  bandCorner: BAND_CORNER,
  thinnestBand: THINNEST_BAND,
}

export function FunnelChart(settings: FunnelChartProps) {
  const { label, style, entrance } = settings
  const styles = useStyles(createStyles)
  const design = useDesign()
  const funnel = useFunnelChart(settings)
  const { shownStep } = funnel

  if (shownStep == null) {
    return null
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View accessibilityLabel={label} role="group">
        <FunnelPlate
          funnel={funnel}
          measures={MEASURES}
          milliseconds={PLATE_MILLISECONDS}
          style={styles.plate}
        />

        <View style={styles.body}>
          <FunnelBands
            color={design.primaryInk}
            funnel={funnel}
            measures={MEASURES}
            neckStrength={NECK_STRENGTH}
            style={styles.drawing}
          />
        </View>

        {funnel.steps.map(function showStep(step) {
          return <StepRow funnel={funnel} key={step.name} step={step} />
        })}
      </View>

      <FunnelDetails step={shownStep} style={styles.detailsFrame}>
        <StepDetails funnel={funnel} step={shownStep} />
      </FunnelDetails>
    </Entrance>
  )
}

interface StepProps {
  funnel: FunnelChartState
  step: MeasuredStep
}

// The share that stayed, and below it the name and the amount of the step.
function StepRow({ funnel, step }: StepProps) {
  const styles = useStyles(createStyles)

  return (
    <View>
      {step.shareOfBefore != null && (
        <View style={styles.gap}>
          <View style={styles.gapMiddle}>
            <Text
              aria-hidden={true}
              style={[
                styles.share,
                step == funnel.biggestDrop && styles.biggestShare,
              ]}
            >
              {writeShare(step.shareOfBefore)}
            </Text>
          </View>
        </View>
      )}

      <FunnelStepPress
        funnel={funnel}
        step={step}
        style={styles.step}
        touchMargin={STEP_TOUCH_MARGIN}
      >
        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.name}>
            {step.name}
          </Text>
          <Text numberOfLines={1} style={styles.amount}>
            {funnel.formatValue(step.amount)}
          </Text>
        </View>
      </FunnelStepPress>
    </View>
  )
}

function StepDetails({ funnel, step }: StepProps) {
  const styles = useStyles(createStyles)
  const { words, formatValue } = funnel

  return (
    <View style={styles.details}>
      <View style={styles.detailsHeading}>
        <Text numberOfLines={1} style={styles.detailsName}>
          {step.name}
        </Text>

        {step == funnel.biggestDrop && (
          <Badge entrance="none" variant="outline">
            {words.biggestDrop}
          </Badge>
        )}
      </View>

      <View style={styles.figures}>
        <Figure
          figure={writeShare(step.shareOfFirst)}
          label={words.ofEveryone}
        />

        {step.shareOfBefore != null && (
          <Figure
            figure={writeShare(step.shareOfBefore)}
            label={words.ofStepBefore}
          />
        )}

        {step.shareOfBefore != null && (
          <Figure
            figure={formatValue(step.lostBefore)}
            label={words.leftBeforeThis}
          />
        )}
      </View>
    </View>
  )
}

function Figure({ figure, label }: { figure: string; label: string }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.figureColumn}>
      <Text numberOfLines={1} style={styles.figure}>
        {figure}
      </Text>
      <Text style={styles.figureLabel}>{label}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    plate: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: STEP_HEIGHT,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    body: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: WORDS_WIDTH,
      end: 0,
      paddingEnd: BAND_INSET,
      pointerEvents: 'none',
    },
    drawing: {
      width: '100%',
      height: '100%',
    },
    step: {
      height: STEP_HEIGHT,
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    words: {
      width: WORDS_WIDTH,
      paddingStart: 12,
      paddingEnd: 8,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 12.5,
      lineHeight: 17,
    },
    amount: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    gap: {
      height: GAP_HEIGHT,
      pointerEvents: 'none',
    },
    gapMiddle: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: WORDS_WIDTH,
      end: 0,
      paddingEnd: BAND_INSET,
      alignItems: 'center',
      justifyContent: 'center',
    },
    share: {
      overflow: 'hidden',
      paddingHorizontal: 6,
      borderRadius: 9,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: 11.5,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    biggestShare: {
      backgroundColor: design.foreground,
      color: design.background,
    },
    detailsFrame: {
      paddingTop: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    details: {
      gap: 10,
      paddingHorizontal: 12,
    },
    detailsHeading: {
      minHeight: 24,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    detailsName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    figures: {
      // The first step has fewer words, and must not make the place lower.
      minHeight: 56,
      flexDirection: 'row',
      gap: 12,
    },
    figureColumn: {
      flex: 1,
      minWidth: 0,
    },
    figure: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    figureLabel: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 15,
    },
  })

  return styles
}

prepareStyles(createStyles)
