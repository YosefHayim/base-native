import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'
import {
  HeatMapColumnNames,
  HeatMapGrid,
  HeatMapPlot,
  type HeatMapProps,
  HeatMapReading,
  HeatMapReadLegend,
  HeatMapRoot,
  HeatMapRowNames,
  HeatMapTouch,
  HeatSwatch,
  type ReadCell,
} from './heat-map-parts'

export type { HeatValue } from './heat-map-scale'

// A row is as high as a cell is wide, between these two.
const LOWEST_ROW = 20
const TALLEST_ROW = 32
const RING_ROOM = 2
const LABEL_LIFT = 8
const SWATCH_SIDE = 14

export function HeatMap(settings: HeatMapProps) {
  const { legend = true } = settings
  const styles = useStyles(createStyles)

  return (
    <HeatMapRoot
      {...settings}
      lowestRow={LOWEST_ROW}
      mapStyle={styles.map}
      style={[styles.outside, settings.style]}
      tallestRow={TALLEST_ROW}
      renderEmpty={function showEmpty(words) {
        return (
          <View
            accessibilityLabel={settings.label}
            role="group"
            style={styles.empty}
          >
            <Text style={styles.axisName}>{words}</Text>
          </View>
        )
      }}
    >
      <View style={styles.gridRow}>
        <HeatMapRowNames
          rowStyle={styles.rowName}
          style={styles.rowNames}
          renderName={function showRowName(name, isRead) {
            return (
              <Text
                numberOfLines={1}
                style={[styles.axisName, isRead && styles.readName]}
              >
                {name}
              </Text>
            )
          }}
        />

        <HeatMapPlot style={styles.plot}>
          <HeatMapGrid mirroredStyle={styles.mirrored} />
          <HeatMapTouch />

          <HeatMapReading
            labelLift={LABEL_LIFT}
            ringRoom={RING_ROOM}
            style={styles.reading}
          >
            {function showReading(readCell) {
              return <CellReading readCell={readCell} />
            }}
          </HeatMapReading>
        </HeatMapPlot>
      </View>

      <HeatMapColumnNames style={styles.columnNames} />

      {legend && <HeatMapReadLegend />}
    </HeatMapRoot>
  )
}

// The ring around the read cell, and the label above it.
function CellReading({ readCell }: { readCell: ReadCell }) {
  const styles = useStyles(createStyles)

  return (
    <>
      <View style={[styles.ring, readCell.ring]} />

      <View
        onLayout={readCell.measureLabel}
        style={[
          styles.label,
          readCell.labelPlace,
          readCell.isMeasured == false && styles.unmeasured,
        ]}
      >
        <Text numberOfLines={1} style={styles.axisName}>
          {readCell.title}
        </Text>

        <View style={styles.valueRow}>
          {readCell.value != null && (
            <HeatSwatch
              scale={readCell.scale}
              side={SWATCH_SIDE}
              value={readCell.value}
            />
          )}
          <Text numberOfLines={1} style={styles.value}>
            {readCell.words}
          </Text>
        </View>
      </View>
    </>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: 140,
      alignItems: 'center',
      justifyContent: 'center',
    },
    map: {
      width: '100%',
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    gridRow: {
      flexDirection: 'row',
      // The label of a cell lies over everything around the grid.
      zIndex: 1,
    },
    rowNames: {
      width: SIDE_COLUMN_WIDTH,
      paddingEnd: design.captionGap,
    },
    rowName: {
      justifyContent: 'center',
    },
    axisName: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    readName: {
      color: design.foreground,
    },
    plot: {
      flex: 1,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    columnNames: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
      marginBottom: design.actionGap,
    },
    reading: {
      pointerEvents: 'none',
    },
    ring: {
      position: 'absolute',
      borderWidth: 1.5,
      borderColor: design.foreground,
      borderRadius: 5,
      borderCurve: 'continuous',
    },
    label: {
      position: 'absolute',
      gap: 2,
      paddingVertical: 6,
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    unmeasured: {
      opacity: 0,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    value: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
