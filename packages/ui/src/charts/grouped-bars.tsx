import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { LABEL_LINE_HEIGHT, PLOT_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'
import {
  GroupedBarsDrawing,
  GroupedBarsPlot,
  type GroupedBarsProps,
  GroupedBarsReader,
  GroupedBarsReadLegend,
  GroupedBarsRoot,
  GroupedBarsTicks,
  GroupedBarsTouch,
  GroupedBarsZoom,
} from './grouped-bars-parts'

export type { ChartReading, ChartSeries } from './chart-scale'
export type { GroupedBarsLayout } from './grouped-bars-parts'
export type { BarsSpan } from './grouped-bars-span'
export type { GroupedBarsWords } from './grouped-bars-words'

// Room for an amount above the highest bar.
const NAME_HEIGHT = 18
const NAME_ROOM = 120
const STRIP_HEIGHT = 44

export function GroupedBars(settings: GroupedBarsProps) {
  const styles = useStyles(createStyles)

  return (
    <GroupedBarsRoot
      {...settings}
      columnStyle={styles.column}
      style={[styles.outside, settings.style]}
      renderEmpty={function showEmpty(words) {
        return (
          <View
            accessibilityLabel={settings.label}
            role="group"
            style={styles.empty}
          >
            <Text style={styles.emptyWords}>{words}</Text>
          </View>
        )
      }}
    >
      <GroupedBarsReader style={styles.chart}>
        <GroupedBarsReadLegend />

        <View style={styles.plotRow}>
          <GroupedBarsTicks />

          <GroupedBarsPlot style={styles.plot}>
            <GroupedBarsDrawing
              labelsStyle={styles.labels}
              mirroredStyle={styles.mirrored}
              nameHeight={NAME_HEIGHT}
              nameRoom={NAME_ROOM}
              nameStyle={styles.barName}
              zeroLineStyle={styles.zeroLine}
            />
            <GroupedBarsTouch />
          </GroupedBarsPlot>
        </View>
      </GroupedBarsReader>

      <GroupedBarsZoom style={styles.strip} />
    </GroupedBarsRoot>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: PLOT_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    column: {
      width: '100%',
      gap: design.captionGap * 2,
    },
    chart: {
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingBottom: LABEL_LINE_HEIGHT + design.captionGap,
      // The label of a reading may be taller than the plot.
      zIndex: 1,
    },
    plot: {
      flex: 1,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    zeroLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.mutedForeground,
    },
    barName: {
      position: 'absolute',
      width: NAME_ROOM,
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_HEIGHT,
      textAlign: 'center',
      pointerEvents: 'none',
    },
    labels: {
      marginTop: design.captionGap,
    },
    strip: {
      height: STRIP_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
    },
  })

  return styles
}

prepareStyles(createStyles)
