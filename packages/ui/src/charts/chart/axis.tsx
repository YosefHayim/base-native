import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { CHANGE_MILLISECONDS } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { CrossFade } from '../../motion/cross-fade'
import { Text } from '../../words-and-labels/text/text'
import {
  type ChartAxis,
  type ChartScale,
  type ChartSeries,
  type ChartTick,
  fadeBeyondPlot,
  type PlotSize,
  readAmountY,
  readShare,
  writeTick,
} from './scale'
import { ChartSwatch } from './swatch'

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

interface GridProps extends AxisProps {
  // Instead of the grid line of the kit.
  lineStyle?: StyleProp<ViewStyle>
}

interface ZeroLineProps {
  axis: ChartAxis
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
const LONG_TICK_ROOM = 12

export function ChartLegendRow({ series, isLine }: ChartLegendRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.legend}>
      {series.map(function showName(oneSeries, seriesIndex) {
        return (
          <View key={oneSeries.name} style={styles.legendName}>
            <ChartSwatch
              color={oneSeries.color}
              isLine={isLine}
              seriesIndex={seriesIndex}
            />
            <Text style={styles.name}>{oneSeries.name}</Text>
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
  const styles = useStyles(createStyles)

  return (
    <View style={styles.tickColumn}>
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
  const styles = useStyles(createStyles)
  const place = {
    top: readAmountY(tick.amount, size) - LABEL_LINE_HEIGHT / 2,
    opacity: fadeBeyondPlot(tick, size),
  }

  return (
    <View style={[styles.tickBesidePlot, place]}>
      <Text adjustsFontSizeToFit={true} numberOfLines={1} style={styles.tick}>
        {writeAmount(tick.amount)}
      </Text>
    </View>
  )
}

export function LevelLines({ scale, size, lineStyle }: GridProps) {
  const styles = useStyles(createStyles)

  return scale.ticks.map(function showLine(tick) {
    const place = {
      top: readAmountY(tick.amount, size),
      opacity: fadeBeyondPlot(tick, size),
    }

    return (
      <View key={tick.amount} style={[styles.levelLine, lineStyle, place]} />
    )
  })
}

export function UprightLines({ scale, size, lineStyle }: GridProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.insidePads}>
      {scale.ticks.map(function showLine(tick) {
        const place = {
          start: writePercent(readShare(tick.amount, size)),
          opacity: fadeBeyondPlot(tick, size),
        }

        return (
          <View
            key={tick.amount}
            style={[styles.uprightLine, lineStyle, place]}
          />
        )
      })}
    </View>
  )
}

// Where gains and losses part.
export function ZeroLine({ axis, size }: ZeroLineProps) {
  const styles = useStyles(createStyles)

  if (axis == 'horizontal') {
    const start = writePercent(readShare(0, size))

    return (
      <View style={styles.insidePads}>
        <View style={[styles.uprightLine, styles.zeroLine, { start }]} />
      </View>
    )
  }

  return (
    <View
      style={[styles.levelLine, styles.zeroLine, { top: readAmountY(0, size) }]}
    />
  )
}

export function TickRow({ scale, size }: AxisProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.tickRow}>
      {scale.ticks.map(function showTick(tick) {
        return <TickBelowPlot key={tick.amount} size={size} tick={tick} />
      })}
    </View>
  )
}

// Zero starts at its line and the peak ends at its line, so none hangs out.
function TickBelowPlot({ tick, size }: TickProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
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
    <Text style={[styles.tick, styles.tickBelowPlot, place]}>
      {writeTick(tick.amount)}
    </Text>
  )
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

export function LabelRow({ labels, plotWidth }: LabelsProps) {
  const styles = useStyles(createStyles)
  const slotWidth = plotWidth / labels.length
  const isCrowded = slotWidth < NARROWEST_CATEGORY
  const doubleSlot = { width: slotWidth * 2 }

  // Until the width is known nobody can say which labels fit.
  const isHidden = plotWidth <= 0

  return (
    <View style={[styles.labelRow, isHidden && styles.hidden]}>
      {labels.map(function showLabel(label, slot) {
        // A narrow plot names every second place, each across two slots.
        const isNamed = isCrowded == false || slot % 2 == 0
        const slotName = `slot-${slot}`

        return (
          <View key={slotName} style={styles.labelSlot}>
            {isNamed && (
              <Text
                style={[
                  styles.label,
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
  const styles = useStyles(createStyles)

  return (
    <CrossFade
      milliseconds={CHANGE_MILLISECONDS}
      name={labels.join(', ')}
      style={styles.sideColumn}
    >
      <View style={styles.sideLabels}>
        {labels.map(function showLabel(label, slot) {
          const slotName = `slot-${slot}`

          return (
            <View key={slotName} style={styles.sideLabelSlot}>
              <Text style={styles.sideLabel}>{label}</Text>
            </View>
          )
        })}
      </View>
    </CrossFade>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_LINE_HEIGHT,
    },
    // A phone gives a number only the room between start and end, and a price
    // such as €1,500 needs more than the column.
    tickBesidePlot: {
      position: 'absolute',
      start: -LONG_TICK_ROOM,
      end: design.captionGap,
      alignItems: 'flex-end',
    },
    tickBelowPlot: {
      position: 'absolute',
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
    zeroLine: {
      backgroundColor: design.mutedForeground,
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

  return styles
}

prepareStyles(createStyles)
