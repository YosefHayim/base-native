import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { LABEL_LINE_HEIGHT } from './chart-axis'
import { GroupSwatch } from './scatter-chart-marks'
import {
  listAcrossTicks,
  type ScatterChartProps,
  type ScatterChartState,
  ScatterDrawing,
  ScatterLegendName,
  ScatterOverlay,
  ScatterReader,
  ScatterUpTicks,
  usePointLabel,
  useScatterChart,
  useScatterWords,
} from './scatter-chart-parts'
import { type PlacedPoint, SCATTER_PAD } from './scatter-chart-points'

export type { ScatterGroup, ScatterPoint } from './scatter-chart-points'
export type { ScatterChartWords } from './scatter-chart-words'

const SCATTER_HEIGHT = 220
// Before the width is known.
const FIRST_WIDTH = 320
// Wide enough for a price such as €1,500.
const UP_COLUMN_WIDTH = 56
// Half a number stands beyond the last line.
const TICK_WIDTH = 48
const END_ROOM = 16
const LABEL_LIFT = 10
const PLATE_HEIGHT = 20
// The guide lines stop this far before the point.
const GUIDE_GAP = 5

export function ScatterChart(settings: ScatterChartProps) {
  const { label, groups, style, entrance } = settings
  const styles = useStyles(createStyles)
  const words = useScatterWords(settings.words)
  const hasPoints = groups.some(function hasAny({ points }) {
    return points.length > 0
  })

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {hasPoints == false && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.quiet}>{words.empty}</Text>
        </View>
      )}

      {hasPoints && <ScatterFrame {...settings} />}
    </Entrance>
  )
}

function ScatterFrame(settings: ScatterChartProps) {
  const styles = useStyles(createStyles)
  const words = useScatterWords(settings.words)
  const chart = useScatterChart(settings, {
    height: SCATTER_HEIGHT,
    firstWidth: FIRST_WIDTH,
    upColumnWidth: UP_COLUMN_WIDTH,
    endRoom: END_ROOM,
  })
  const { chosenMark, chosenGroup, acrossSize } = chart
  const acrossTicks = listAcrossTicks(
    chart.scales.across,
    acrossSize,
    chart.writeAcrossTick,
  )

  return (
    <View style={styles.frame}>
      <Legend chart={chart} />

      <View style={styles.upLabelRow}>
        <Text style={styles.quiet}>{chart.upLabel}</Text>

        {chart.hasTrend && (
          <View style={styles.trendName}>
            <View style={styles.trendSwatch}>
              <View style={styles.trendDash} />
              <View style={styles.trendDash} />
            </View>
            <Text style={styles.quiet}>{words.trend}</Text>
          </View>
        )}
      </View>

      <ScatterReader chart={chart} style={styles.reader}>
        <View style={styles.plotRow}>
          <View
            style={[styles.ticks, chosenMark != null && styles.steppedBack]}
          >
            <ScatterUpTicks chart={chart} />
          </View>

          <View style={styles.plot}>
            <ScatterDrawing chart={chart} />

            <View
              style={[
                StyleSheet.absoluteFill,
                styles.chosen,
                chosenMark != null && styles.steppedBack,
              ]}
            >
              <View aria-hidden={true} style={styles.acrossTicks}>
                {acrossTicks.map(function showTick({ amount, words, place }) {
                  return (
                    <Text
                      key={amount}
                      numberOfLines={1}
                      style={[styles.quiet, styles.acrossTick, place]}
                    >
                      {words}
                    </Text>
                  )
                })}
              </View>
            </View>

            {chosenMark != null && chosenGroup != null && (
              <ChosenPoint chart={chart} mark={chosenMark} />
            )}
          </View>
        </View>

        <Text style={[styles.quiet, styles.acrossLabel]}>
          {chart.acrossLabel}
        </Text>
      </ScatterReader>
    </View>
  )
}

function Legend({ chart }: { chart: ScatterChartState }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.legend}>
      {chart.groups.map(function showName(group, groupIndex) {
        const isQuiet =
          chart.focusedName != null && chart.focusedName != group.name

        return (
          <ScatterLegendName
            chart={chart}
            key={group.name}
            name={group.name}
            style={styles.legendName}
          >
            <GroupSwatch color={group.color} groupIndex={groupIndex} />
            <Text style={[styles.name, isQuiet && styles.quietName]}>
              {group.name}
            </Text>
          </ScatterLegendName>
        )
      })}
    </View>
  )
}

// Two thin lines lead to both scales, and the exact numbers stand there. So the
// label beside the point only needs its name.
function ChosenPoint({
  chart,
  mark,
}: {
  chart: ScatterChartState
  mark: PlacedPoint
}) {
  const styles = useStyles(createStyles)
  const { labelPlace, measureLabel } = usePointLabel({
    mark,
    plotWidth: chart.plotWidth,
    lift: LABEL_LIFT,
  })
  const { x, y, radius, groupIndex } = mark
  const group = chart.groups[groupIndex]
  const sizeWords = chart.writeSizeOf(mark.point)

  return (
    <ScatterOverlay style={styles.chosen}>
      <View
        style={[styles.levelGuide, { top: y, width: x - radius - GUIDE_GAP }]}
      />
      <View
        style={[styles.uprightGuide, { start: x, top: y + radius + GUIDE_GAP }]}
      />

      <View
        style={[styles.plate, styles.upPlate, { top: y - PLATE_HEIGHT / 2 }]}
      >
        <Text numberOfLines={1} style={styles.plateWords}>
          {chart.writeUp(mark.point.y)}
        </Text>
      </View>

      <View style={[styles.acrossPlatePlace, { start: x - TICK_WIDTH }]}>
        <View style={styles.plate}>
          <Text numberOfLines={1} style={styles.plateWords}>
            {chart.writeAcross(mark.point.x)}
          </Text>
        </View>
      </View>

      <View onLayout={measureLabel} style={[styles.label, labelPlace]}>
        <View style={styles.labelRow}>
          <GroupSwatch color={group?.color} groupIndex={groupIndex} />
          <Text numberOfLines={1} style={styles.labelName}>
            {mark.point.name ?? group?.name}
          </Text>
        </View>

        {sizeWords != null && (
          <Text numberOfLines={1} style={styles.quiet}>
            {sizeWords}
          </Text>
        )}
      </View>
    </ScatterOverlay>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: SCATTER_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
    },
    legendName: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44,
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    quietName: {
      color: design.mutedForeground,
    },
    upLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: design.dialogGap,
      marginEnd: END_ROOM,
    },
    trendName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    trendSwatch: {
      flexDirection: 'row',
      gap: 3,
    },
    trendDash: {
      width: 7,
      height: 2,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: LABEL_LINE_HEIGHT + 2,
    },
    reader: {
      width: '100%',
      gap: 2,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      height: SCATTER_HEIGHT + LABEL_LINE_HEIGHT + design.captionGap,
      // The label of a point may reach over the words below.
      zIndex: 1,
    },
    ticks: {
      alignItems: 'flex-end',
      width: UP_COLUMN_WIDTH,
    },
    plot: {
      flex: 1,
      height: SCATTER_HEIGHT,
      marginEnd: END_ROOM,
    },
    acrossTicks: {
      position: 'absolute',
      top: SCATTER_HEIGHT + design.captionGap,
      start: SCATTER_PAD,
      end: SCATTER_PAD,
      height: LABEL_LINE_HEIGHT,
    },
    acrossTick: {
      position: 'absolute',
      top: 0,
      width: TICK_WIDTH,
      marginStart: -TICK_WIDTH / 2,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    acrossLabel: {
      marginEnd: END_ROOM,
      marginStart: UP_COLUMN_WIDTH,
      textAlign: 'center',
    },
    chosen: {
      pointerEvents: 'none',
    },
    // The numbers of the scale make place for the exact one.
    steppedBack: {
      opacity: 0.35,
    },
    levelGuide: {
      position: 'absolute',
      start: 0,
      height: 1,
      backgroundColor: design.mutedForeground,
    },
    uprightGuide: {
      position: 'absolute',
      bottom: 0,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
    plate: {
      height: PLATE_HEIGHT,
      justifyContent: 'center',
      paddingHorizontal: 6,
      borderRadius: Math.min(design.radiusMedium, 6),
      backgroundColor: design.foreground,
    },
    upPlate: {
      position: 'absolute',
      end: '100%',
    },
    acrossPlatePlace: {
      position: 'absolute',
      top: SCATTER_HEIGHT + design.captionGap - 2,
      width: TICK_WIDTH * 2,
      alignItems: 'center',
    },
    plateWords: {
      color: design.background,
      fontSize: design.labelSize - 2,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    label: {
      position: 'absolute',
      maxWidth: '100%',
      gap: 1,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    labelName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
