// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { listZeros, mixAmounts, useGlide } from '../hooks/use-glide'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'

export type ActivityGaugeSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ActivityGaugeRing {
  amount: number
  label: string
  maximum: number
}

interface ActivityGaugeProps {
  rings: readonly ActivityGaugeRing[]
  size?: ActivityGaugeSize
  style?: StyleProp<ViewStyle>
  description: string
  title: string
  numberEffect?: NumberEffect
  entrance?: EntrancePreset
}

interface RingRadius {
  ringIndex: number
  side: number
  stroke: number
}

interface RingBox {
  ringCount: number
  side: number
  stroke: number
}

interface GaugeWords {
  rings: readonly ActivityGaugeRing[]
  subtitle: string
  title: string
}

interface ActivityGaugeRingDrawn {
  amount: number
  center: number
  label: string
  maximum: number
  portion: number
  radius: number
  stroke: number
  strength: number
}

interface ActivityGaugeRingProps {
  ring: ActivityGaugeRingDrawn
}

function ActivityGaugeArc({ ring }: ActivityGaugeRingProps) {
  const design = useDesign()
  const isEmptyRing = ring.portion == 0

  if (isEmptyRing) {
    return null
  }

  const dash = readArcDash(ring.radius, ring.portion)

  const isFullRing = dash == null

  if (isFullRing) {
    return (
      <Circle
        cx={ring.center}
        cy={ring.center}
        fill="none"
        r={ring.radius}
        stroke={design.primary}
        strokeOpacity={ring.strength}
        strokeWidth={ring.stroke}
      />
    )
  }

  // SVG strokes start at the right. This turn starts the arc at the top.
  const arcTurn = `rotate(-90, ${ring.center}, ${ring.center})`

  return (
    <Circle
      cx={ring.center}
      cy={ring.center}
      fill="none"
      r={ring.radius}
      stroke={design.primary}
      strokeOpacity={ring.strength}
      strokeDasharray={dash}
      strokeLinecap="round"
      strokeWidth={ring.stroke}
      transform={arcTurn}
    />
  )
}

function showArc(ring: ActivityGaugeRingDrawn) {
  return <ActivityGaugeArc key={ring.label} ring={ring} />
}

function ActivityGaugeLegendRow({ ring }: ActivityGaugeRingProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const amountLine = readAmountLine(ring)
  const dotLook = { backgroundColor: design.primary, opacity: ring.strength }

  return (
    <View style={looks.legendRow}>
      <View style={[looks.dot, dotLook]} />
      <Text style={looks.legendLabel}>{ring.label}</Text>
      <Text style={looks.legendAmount}>{amountLine}</Text>
    </View>
  )
}

function showLegendRow(ring: ActivityGaugeRingDrawn) {
  return <ActivityGaugeLegendRow key={ring.label} ring={ring} />
}

export function ActivityGauge({
  rings,
  size = 'md',
  style,
  description,
  title,
  numberEffect,
  entrance,
}: ActivityGaugeProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const side = readGaugeSide(size)
  const stroke = readRingStroke(size)
  const center = side / 2
  const titleSize = readTitleSize(size, design)

  const centerWidth = readCenterWidth(
    {
      ringCount: rings.length,
      side,
      stroke,
    },
    design,
  )

  const gaugeLabel = readGaugeLabel({ rings, subtitle: description, title })

  const portions = rings.map(readRingPortion)
  const shownPortions = useGlide({
    start: listZeros(portions),
    target: portions,
    mix: mixAmounts,
  })

  function drawRing(
    ring: ActivityGaugeRing,
    ringIndex: number,
  ): ActivityGaugeRingDrawn {
    const radius = readRingRadius({ ringIndex, side, stroke })
    const portion = shownPortions[ringIndex] ?? 0
    const strength = readRingStrength(ringIndex)

    return {
      amount: ring.amount,
      center,
      label: ring.label,
      maximum: ring.maximum,
      portion,
      radius,
      stroke,
      strength,
    }
  }

  const drawnRings = rings.map(drawRing)

  const frameLook = { width: side, maxWidth: '100%' } as const
  const titleLook = { fontSize: titleSize, maxWidth: centerWidth }
  const subtitleLook = { maxWidth: centerWidth }

  return (
    <Entrance preset={entrance} style={frameLook}>
      <View
        accessibilityLabel={gaugeLabel}
        accessible={true}
        style={[looks.gauge, frameLook, style]}
      >
        <View style={looks.ringBox}>
          <Svg height="100%" viewBox={`0 0 ${side} ${side}`} width="100%">
            {drawnRings.map(function showTrack(ring) {
              return (
                <Circle
                  key={`${ring.label}-track`}
                  cx={ring.center}
                  cy={ring.center}
                  fill="none"
                  r={ring.radius}
                  stroke={design.border}
                  strokeWidth={ring.stroke}
                />
              )
            })}
            {drawnRings.map(showArc)}
          </Svg>

          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, looks.center]}
          >
            <MovingNumber
              effect={numberEffect}
              style={[looks.title, titleLook]}
            >
              {title}
            </MovingNumber>
            <Text style={[looks.subtitle, subtitleLook]}>{description}</Text>
          </View>
        </View>

        <View style={looks.legend}>{drawnRings.map(showLegendRow)}</View>
      </View>
    </Entrance>
  )
}

const legendDotRadius = 4
const legendDotSide = legendDotRadius + legendDotRadius

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    gauge: {
      alignItems: 'stretch',
      gap: design.dialogGap,
    },
    ringBox: {
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontWeight: '500',
      textAlign: 'center',
    },
    subtitle: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    legend: {
      gap: design.captionGap,
    },
    legendRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    dot: {
      borderRadius: legendDotRadius,
      height: legendDotSide,
      width: legendDotSide,
    },
    legendLabel: {
      color: design.foreground,
      flex: 1,
      fontSize: design.labelSize,
    },
    legendAmount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

function readGaugeSide(size: ActivityGaugeSize): number {
  const extraSmallSide = 220
  const smallSide = 260
  const mediumSide = 300
  const largeSide = 340

  switch (size) {
    case 'xs':
      return extraSmallSide

    case 'sm':
      return smallSide

    case 'md':
      return mediumSide

    case 'lg':
      return largeSide
  }
}

function readRingStroke(size: ActivityGaugeSize): number {
  const extraSmallStroke = 10
  const smallStroke = 12
  const mediumStroke = 14
  const largeStroke = 16

  switch (size) {
    case 'xs':
      return extraSmallStroke

    case 'sm':
      return smallStroke

    case 'md':
      return mediumStroke

    case 'lg':
      return largeStroke
  }
}

function readTitleSize(size: ActivityGaugeSize, design: Design): number {
  switch (size) {
    case 'xs':
      return design.bodySize

    case 'sm':
      return design.titleSize

    case 'md':
      return design.titleSize

    case 'lg':
      return design.pageTitleSize
  }
}

function readRingRadius(ring: RingRadius): number {
  const ringGap = 6
  const edgeInset = ring.stroke / 2
  const outerRadius = ring.side / 2 - edgeInset

  const step = ring.stroke + ringGap
  const radius = outerRadius - ring.ringIndex * step

  const isRadiusTooSmall = radius < edgeInset

  if (isRadiusTooSmall) {
    return edgeInset
  }

  return radius
}

function readRingPortion(ring: ActivityGaugeRing): number {
  const isMaximumEmpty = ring.maximum == 0

  if (isMaximumEmpty) {
    return 0
  }

  const isMaximumNegative = ring.maximum < 0

  if (isMaximumNegative) {
    return 0
  }

  const portion = ring.amount / ring.maximum

  const isBelowEmpty = portion < 0

  if (isBelowEmpty) {
    return 0
  }

  const isAboveFull = portion > 1

  if (isAboveFull) {
    return 1
  }

  return portion
}

// Steps of one colour stay apart in light and dark, which design greys do not.
function readRingStrength(ringIndex: number): number {
  const ringStrengths = [1, 0.55, 0.32]
  const strength = ringStrengths[ringIndex % ringStrengths.length]

  if (strength == null) {
    return 1
  }

  return strength
}

function readArcDash(radius: number, portion: number): string | null {
  const isFullRing = portion == 1

  if (isFullRing) {
    return null
  }

  const fullTurn = 2 * Math.PI * radius
  const drawn = fullTurn * portion
  const remainder = fullTurn - drawn

  return `${drawn} ${remainder}`
}

function readCenterWidth(gauge: RingBox, design: Design): number {
  const hasNoRings = gauge.ringCount == 0

  if (hasNoRings) {
    return gauge.side
  }

  const lastRingIndex = gauge.ringCount - 1
  const innermostRadius = readRingRadius({
    ringIndex: lastRingIndex,
    side: gauge.side,
    stroke: gauge.stroke,
  })

  const halfStroke = gauge.stroke / 2
  const innerHoleRadius = innermostRadius - halfStroke
  const innerClear = innerHoleRadius + innerHoleRadius
  const centerInset = design.actionGap + design.actionGap
  const centerWidth = innerClear - centerInset

  const isCenterTooNarrow = centerWidth < 0

  if (isCenterTooNarrow) {
    return 0
  }

  return centerWidth
}

function readAmountLine(ring: ActivityGaugeRing): string {
  return `${ring.amount} / ${ring.maximum}`
}

function readRingSummary(ring: ActivityGaugeRing): string {
  const amountLine = readAmountLine(ring)

  return `${ring.label} ${amountLine}`
}

function readGaugeLabel(gauge: GaugeWords): string {
  const summaries = gauge.rings.map(readRingSummary)
  const ringLine = summaries.join('. ')

  return `${gauge.title}. ${gauge.subtitle}. ${ringLine}`
}

prepareLooks(describeLooks)
