import { I18nManager, Platform, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { CHANGE_MILLISECONDS } from '../hooks/use-glide'
import { CrossFade } from '../motion/cross-fade'
import {
  type ChartScale,
  type ChartSeries,
  type ChartTick,
  fadeBeyondPlot,
  type PlotSize,
  readAmountY,
  readShare,
  writeTick,
} from './chart-scale'
import { ChartSwatch } from './chart-swatch'

interface ChartLegendRowProps {
  series: readonly ChartSeries[]
  isLine: boolean
}

interface TickProps {
  tick: ChartTick
  size: PlotSize
}

interface TickColumnProps extends AxisProps {
  writeAmount?: (amount: number) => string
}

interface TickBesidePlotProps extends TickProps {
  writeAmount: (amount: number) => string
}

interface AxisProps {
  scale: ChartScale
  size: PlotSize
}

interface LabelsProps {
  labels: readonly string[]
  plotWidth: number
}

export const PLOT_HEIGHT = 144
export const PLOT_PAD = 8
export const SIDE_COLUMN_WIDTH = 48
export const LABEL_LINE_HEIGHT = 16

const NARROWEST_CATEGORY = 46

export function ChartLegendRow({ series, isLine }: ChartLegendRowProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.legend}>
      {series.map(function showName(oneSeries, seriesIndex) {
        return (
          <View key={oneSeries.name} style={looks.legendName}>
            <ChartSwatch
              color={oneSeries.color}
              isLine={isLine}
              seriesIndex={seriesIndex}
            />
            <Text style={looks.name}>{oneSeries.name}</Text>
          </View>
        )
      })}
    </View>
  )
}

export function TickColumn({
  scale,
  size,
  writeAmount = writeTick,
}: TickColumnProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.tickColumn}>
      {scale.ticks.map(function showTick(tick) {
        return (
          <TickBesidePlot
            key={tick.amount}
            size={size}
            tick={tick}
            writeAmount={writeAmount}
          />
        )
      })}
    </View>
  )
}

function TickBesidePlot({ tick, size, writeAmount }: TickBesidePlotProps) {
  const looks = useLooks(describeLooks)
  const place = {
    top: readAmountY(tick.amount, size) - LABEL_LINE_HEIGHT / 2,
    opacity: fadeBeyondPlot(tick, size),
  }

  return (
    <Text numberOfLines={1} style={[looks.tick, looks.tickBesidePlot, place]}>
      {writeAmount(tick.amount)}
    </Text>
  )
}

export function LevelLines({ scale, size }: AxisProps) {
  const looks = useLooks(describeLooks)

  return scale.ticks.map(function showLine(tick) {
    const place = {
      top: readAmountY(tick.amount, size),
      opacity: fadeBeyondPlot(tick, size),
    }

    return <View key={tick.amount} style={[looks.levelLine, place]} />
  })
}

export function UprightLines({ scale, size }: AxisProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.insidePads}>
      {scale.ticks.map(function showLine(tick) {
        const place = {
          start: writePercent(readShare(tick.amount, size)),
          opacity: fadeBeyondPlot(tick, size),
        }

        return <View key={tick.amount} style={[looks.uprightLine, place]} />
      })}
    </View>
  )
}

export function TickRow({ scale, size }: AxisProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.tickRow}>
      {scale.ticks.map(function showTick(tick) {
        return <TickBelowPlot key={tick.amount} size={size} tick={tick} />
      })}
    </View>
  )
}

// Zero starts at its line and the peak ends at its line, so none hangs out.
function TickBelowPlot({ tick, size }: TickProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const share = readShare(tick.amount, size)
  let shift = writePercent(-share)

  if (isRightToLeft) {
    shift = writePercent(share)
  }

  const place = {
    start: writePercent(share),
    opacity: fadeBeyondPlot(tick, size),
    transform: [{ translateX: shift }],
  }

  return (
    <Text style={[looks.tick, looks.tickBelowPlot, place]}>
      {writeTick(tick.amount)}
    </Text>
  )
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

export function LabelRow({ labels, plotWidth }: LabelsProps) {
  const looks = useLooks(describeLooks)
  const slotWidth = plotWidth / labels.length
  const isCrowded = slotWidth < NARROWEST_CATEGORY
  const doubleSlot = { width: slotWidth * 2 }

  // Until the width is known nobody can say which labels fit.
  const isHidden = plotWidth <= 0

  return (
    <View style={[looks.labelRow, isHidden && looks.hidden]}>
      {labels.map(function showLabel(label, slot) {
        // A narrow plot names every second place, each across two slots.
        const isNamed = isCrowded == false || slot % 2 == 0

        return (
          <View key={label} style={looks.labelSlot}>
            {isNamed && (
              <Text
                style={[
                  looks.label,
                  isCrowded && isHidden == false && doubleSlot,
                ]}
              >
                {label}
              </Text>
            )}
          </View>
        )
      })}
    </View>
  )
}

export function SideLabels({ labels }: Pick<LabelsProps, 'labels'>) {
  const looks = useLooks(describeLooks)

  return (
    <CrossFade
      milliseconds={CHANGE_MILLISECONDS}
      name={labels.join(', ')}
      style={looks.sideColumn}
    >
      <View style={looks.sideLabels}>
        {labels.map(function showLabel(label) {
          return (
            <View key={label} style={looks.sideLabelSlot}>
              <Text style={looks.sideLabel}>{label}</Text>
            </View>
          )
        })}
      </View>
    </CrossFade>
  )
}

// A phone follows its own language, the web follows the DirectionProvider.
export function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.dialogGap,
      marginStart: SIDE_COLUMN_WIDTH,
    },
    legendName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    tickColumn: {
      height: PLOT_HEIGHT,
      width: SIDE_COLUMN_WIDTH,
    },
    tick: {
      position: 'absolute',
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_LINE_HEIGHT,
    },
    tickBesidePlot: {
      end: design.captionGap,
    },
    tickBelowPlot: {
      top: 0,
    },
    tickRow: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH + PLOT_PAD,
      marginEnd: PLOT_PAD,
    },
    levelLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    insidePads: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: PLOT_PAD,
      end: PLOT_PAD,
    },
    uprightLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
    },
    labelRow: {
      flexDirection: 'row',
    },
    hidden: {
      opacity: 0,
    },
    labelSlot: {
      flex: 1,
      alignItems: 'center',
      height: LABEL_LINE_HEIGHT,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: LABEL_LINE_HEIGHT,
      textAlign: 'center',
    },
    sideColumn: {
      height: PLOT_HEIGHT,
      width: SIDE_COLUMN_WIDTH,
    },
    sideLabels: {
      height: PLOT_HEIGHT,
      paddingEnd: design.captionGap,
    },
    sideLabelSlot: {
      flex: 1,
      justifyContent: 'center',
    },
    sideLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'right',
    },
  })

  return looks
}

prepareLooks(describeLooks)
