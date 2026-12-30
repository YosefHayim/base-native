import { useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { CHANGE_MILLISECONDS, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'
import { readBarGrowth } from './chart-places'
import { type FormatValue, ReadingArea } from './chart-reading'
import { describeWindowView } from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import { HeatMapLegend } from './heat-map-legend'
import { HeatMark, HeatPlates } from './heat-map-marks'
import {
  describeHeatMoment,
  describeHeatScale,
  type HeatCell,
  type HeatScale,
  type HeatValue,
  type HeatValues,
  keepInGrid,
  mixHeatMoments,
  moveCell,
  readHeat,
  stepThroughCells,
} from './heat-map-scale'
import { describeSpokenPlace, READING_ACTIONS } from './use-chart-reader'

export type { HeatValue } from './heat-map-scale'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    heatMap: HeatMapWords
  }
}

interface HeatMapWords {
  noData: string
}

const englishWords = {
  noData: 'No data',
}

interface HeatMapProps {
  label: string
  rows: readonly string[]
  columns: readonly string[]
  // One list per row, with one value per column.
  values: HeatValues
  min?: number
  max?: number
  formatValue?: FormatValue
  words?: SomeWords<HeatMapWords>
  legend?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface GridProps {
  values: HeatValues
  scale: HeatScale
  columnCount: number
  cellWidth: number
  cellHeight: number
}

interface CellReadingProps {
  cell: HeatCell
  title: string
  words: string
  value: HeatValue
  scale: HeatScale
  cellWidth: number
  cellHeight: number
  plotWidth: number
  gridHeight: number
}

const LOWEST_ROW = 20
const TALLEST_ROW = 32
const RING_ROOM = 2
const LABEL_LIFT = 8

export function HeatMap({
  label,
  rows,
  columns,
  values,
  min,
  max,
  formatValue = String,
  words: passedWords,
  legend = true,
  style,
  entrance,
}: HeatMapProps) {
  const styles = useStyles(createStyles)
  const words = useWords('heatMap', englishWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [heldCell, setHeldCell] = useState<HeatCell | null>(null)
  const grid = { rowCount: rows.length, columnCount: columns.length }
  const isEmpty = rows.length == 0 || columns.length == 0
  const scale = describeHeatScale({ values, min, max })
  const fullValues = fillGrid(values, rows.length, columns.length)

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  if (isEmpty) {
    return (
      <Entrance preset={entrance} style={[styles.outside, style]}>
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.axisName}>{words.noData}</Text>
        </View>
      </Entrance>
    )
  }

  const plotWidth = width - SIDE_COLUMN_WIDTH
  const isMeasured = plotWidth > 0
  const cellWidth = plotWidth / columns.length
  const cellHeight = Math.min(TALLEST_ROW, Math.max(LOWEST_ROW, cellWidth))
  let cell = heldCell

  // The grid may have become smaller since the last touch.
  if (cell != null) {
    cell = keepInGrid(cell, grid)
  }

  const spokenCell = cell ?? { row: 0, column: 0 }

  function readValue({ row, column }: HeatCell): HeatValue {
    return fullValues[row]?.[column] ?? null
  }

  function writeValue(value: HeatValue) {
    if (value == null) {
      return words.noData
    }

    return formatValue(value)
  }

  function writeTitle({ row, column }: HeatCell) {
    return `${rows[row] ?? ''}, ${columns[column] ?? ''}`
  }

  function startReading() {
    setHeldCell(spokenCell)
  }

  function stopReading() {
    setHeldCell(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextCell = moveCell({
      cell,
      key: event.nativeEvent.key,
      grid,
      isRightToLeft,
    })

    if (nextCell == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    setHeldCell(nextCell)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    let step = -1

    if (event.nativeEvent.actionName == 'increment') {
      step = 1
    }

    setHeldCell(stepThroughCells(spokenCell, step, grid))
  }

  const spokenWords = `${writeTitle(spokenCell)}: ${writeValue(readValue(spokenCell))}`
  const columnsView = describeWindowView({
    shownWindow: { first: 0, count: columns.length },
    labels: columns,
    plotWidth,
  })
  let readValueNow: HeatValue | undefined

  if (cell != null) {
    readValueNow = readValue(cell)
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        accessibilityActions={READING_ACTIONS}
        accessibilityLabel={label}
        {...describeSpokenPlace({
          place: spokenCell.row * columns.length + spokenCell.column,
          placeCount: rows.length * columns.length,
          words: spokenWords,
        })}
        accessible={true}
        onAccessibilityAction={handleAccessibilityAction}
        onBlur={stopReading}
        onFocus={startReading}
        onKeyDown={handleKeyDown}
        onLayout={measureWidth}
        role="slider"
        style={styles.map}
        tabIndex={0}
      >
        <View style={styles.gridRow}>
          <View style={styles.rowNames}>
            {rows.map(function showRowName(name, row) {
              return (
                <View
                  // biome-ignore lint/suspicious/noArrayIndexKey: two rows may have the same name, their place is what tells them apart
                  key={row}
                  style={[styles.rowName, { height: cellHeight }]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.axisName,
                      cell?.row == row && styles.readName,
                    ]}
                  >
                    {name}
                  </Text>
                </View>
              )
            })}
          </View>

          <View style={[styles.plot, { height: rows.length * cellHeight }]}>
            {isMeasured && (
              <CrossFade
                milliseconds={CHANGE_MILLISECONDS}
                name={`${rows.length} x ${columns.length}`}
              >
                <View
                  aria-hidden={true}
                  style={isRightToLeft && styles.mirrored}
                >
                  <Grid
                    cellHeight={cellHeight}
                    cellWidth={cellWidth}
                    columnCount={columns.length}
                    scale={scale}
                    values={fullValues}
                  />
                </View>
              </CrossFade>
            )}

            {isMeasured && (
              <View style={StyleSheet.absoluteFill}>
                {rows.map(function listenToRow(_name, row) {
                  // A row that lets go late must not end the reading of another.
                  function readRow(column: number | null) {
                    if (column != null) {
                      setHeldCell({ row, column })
                      return
                    }

                    setHeldCell(function letGoOfRow(lastCell) {
                      if (lastCell?.row == row) {
                        return null
                      }

                      return lastCell
                    })
                  }

                  return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: two rows may have the same name, their place is what tells them apart
                    <View key={row} style={{ height: cellHeight }}>
                      <ReadingArea
                        axis="vertical"
                        isRightToLeft={isRightToLeft}
                        onSlotChange={readRow}
                        size={{
                          width: plotWidth,
                          height: cellHeight,
                          pad: 0,
                          peak: 1,
                        }}
                        slotCount={columns.length}
                      />
                    </View>
                  )
                })}
              </View>
            )}

            {isMeasured && cell != null && (
              <CellReading
                cell={cell}
                cellHeight={cellHeight}
                cellWidth={cellWidth}
                gridHeight={rows.length * cellHeight}
                plotWidth={plotWidth}
                scale={scale}
                title={writeTitle(cell)}
                value={readValue(cell)}
                words={writeValue(readValue(cell))}
              />
            )}
          </View>
        </View>

        <View style={styles.columnNames}>
          {isMeasured && (
            <ChartWindowLabels
              labels={columns}
              plotWidth={plotWidth}
              view={columnsView}
            />
          )}
        </View>

        {legend && (
          <HeatMapLegend
            formatValue={formatValue}
            isRightToLeft={isRightToLeft}
            scale={scale}
            value={readValueNow}
          />
        )}
      </View>
    </Entrance>
  )
}

// The app may send short rows, and every cell needs an answer.
function fillGrid(values: HeatValues, rowCount: number, columnCount: number) {
  const rowPlaces = Array.from({ length: rowCount }).keys()

  return Array.from(rowPlaces, function fillRow(row) {
    const columnPlaces = Array.from({ length: columnCount }).keys()

    return Array.from(columnPlaces, function readCell(column) {
      return values[row]?.[column] ?? null
    })
  })
}

function Grid({
  values,
  scale,
  columnCount,
  cellWidth,
  cellHeight,
}: GridProps) {
  const target = describeHeatMoment(values, scale)
  const moment = useGlide({
    start: { ...target, growth: 0 },
    target,
    mix: mixHeatMoments,
  })
  const rowCount = values.length

  function readCenter(row: number, column: number) {
    return { x: (column + 0.5) * cellWidth, y: (row + 0.5) * cellHeight }
  }

  const filledCenters = values.flatMap(function listFilled(rowValues, row) {
    return rowValues.flatMap(function placeFilled(value, column) {
      if (value == null) {
        return []
      }

      return [readCenter(row, column)]
    })
  })

  return (
    <Svg height={rowCount * cellHeight} width={columnCount * cellWidth}>
      <HeatPlates
        cellHeight={cellHeight}
        cellWidth={cellWidth}
        centers={filledCenters}
      />

      {moment.heats.map(function showCell(heat, place) {
        const row = Math.floor(place / columnCount)
        const column = place % columnCount
        const cellKey = `${row}-${column}`

        // The heat runs from the first corner to the last one.
        const growth = readBarGrowth({
          reach: moment.growth,
          slot: row + column,
          slotCount: rowCount + columnCount - 1,
        })

        return (
          <HeatMark
            cellHeight={cellHeight}
            cellWidth={cellWidth}
            center={readCenter(row, column)}
            heat={heat * growth}
            key={cellKey}
            strength={(moment.strengths[place] ?? 0) * growth}
          />
        )
      })}
    </Svg>
  )
}

function CellReading({
  cell,
  title,
  words,
  value,
  scale,
  cellWidth,
  cellHeight,
  plotWidth,
  gridHeight,
}: CellReadingProps) {
  const styles = useStyles(createStyles)
  const [labelWidth, setLabelWidth] = useState(0)
  const center = (cell.column + 0.5) * cellWidth
  const top = cell.row * cellHeight
  const lastStart = Math.max(0, plotWidth - labelWidth)
  const start = Math.min(lastStart, Math.max(0, center - labelWidth / 2))

  function measureLabel(event: LayoutChangeEvent) {
    setLabelWidth(event.nativeEvent.layout.width)
  }

  // Always above the cell, where the finger is not.
  const labelPlace = { start, bottom: gridHeight - top + LABEL_LIFT }

  const ring = {
    top: top - RING_ROOM,
    start: cell.column * cellWidth - RING_ROOM,
    width: cellWidth + RING_ROOM * 2,
    height: cellHeight + RING_ROOM * 2,
  }

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, styles.reading]}>
      <View style={[styles.ring, ring]} />

      <View
        onLayout={measureLabel}
        style={[styles.label, labelPlace, labelWidth == 0 && styles.unmeasured]}
      >
        <Text numberOfLines={1} style={styles.axisName}>
          {title}
        </Text>

        <View style={styles.valueRow}>
          {value != null && (
            <Svg height={SWATCH_SIDE} width={SWATCH_SIDE}>
              <HeatMark
                cellHeight={SWATCH_SIDE}
                cellWidth={SWATCH_SIDE}
                center={{ x: SWATCH_SIDE / 2, y: SWATCH_SIDE / 2 }}
                heat={readHeat(value, scale)}
                strength={1}
              />
            </Svg>
          )}
          <Text numberOfLines={1} style={styles.value}>
            {words}
          </Text>
        </View>
      </View>
    </View>
  )
}

const SWATCH_SIDE = 14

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
