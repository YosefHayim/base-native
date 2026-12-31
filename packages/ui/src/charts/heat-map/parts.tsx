import { createContext, type ReactNode, useContext, useState } from 'react'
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

import type { SomeWords } from '../../design/language'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { CHANGE_MILLISECONDS, useGlide } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { SIDE_COLUMN_WIDTH } from '../chart/axis'
import { readBarGrowth } from '../chart/places'
import { type FormatValue, ReadingArea } from '../chart/reading'
import { describeWindowView } from '../chart/window'
import { ChartWindowLabels } from '../chart/window-labels'
import { describeSpokenPlace } from '../use-chart-reader'
import { HeatMapLegend } from './legend'
import { HeatMark, HeatPlates } from './marks'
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
} from './scale'
import { englishWords, type HeatMapWords } from './words'

export interface HeatMapProps {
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

// What every piece of one map shares.
function useHeatMapState(props: HeatMapProps, rowHeights: RowHeights) {
  const { rows, columns, values, min, max, formatValue = String } = props
  const words = useWords('heatMap', englishWords, props.words)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [heldCell, setHeldCell] = useState<HeatCell | null>(null)
  const grid = { rowCount: rows.length, columnCount: columns.length }
  const fullValues = fillGrid(values, rows.length, columns.length)
  const scale = describeHeatScale({ values: fullValues, min, max })
  const plotWidth = width - SIDE_COLUMN_WIDTH
  const cellWidth = plotWidth / columns.length
  const cellHeight = Math.min(
    rowHeights.tallest,
    Math.max(rowHeights.lowest, cellWidth),
  )
  let cell = heldCell

  // The grid may have become smaller since the last touch.
  if (cell != null) {
    cell = keepInGrid(cell, grid)
  }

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

  return {
    rows,
    columns,
    formatValue,
    words,
    isRightToLeft,
    isEmpty: rows.length == 0 || columns.length == 0,
    isMeasured: plotWidth > 0,
    grid,
    scale,
    fullValues,
    plotWidth,
    cellWidth,
    cellHeight,
    gridHeight: rows.length * cellHeight,
    cell,
    setWidth,
    setHeldCell,
    readValue,
    writeValue,
    writeTitle,
  }
}

interface RowHeights {
  lowest: number
  tallest: number
}

type HeatMapState = ReturnType<typeof useHeatMapState>

const HeatMapContext = createContext<HeatMapState | null>(null)

function useHeatMap(): HeatMapState {
  const map = useContext(HeatMapContext)

  if (map == null) {
    throw new Error('A piece of the heat map stands outside its map.')
  }

  return map
}

interface HeatMapRootProps extends HeatMapProps {
  mapStyle: StyleProp<ViewStyle>
  lowestRow: number
  tallestRow: number
  renderEmpty: (words: string) => ReactNode
  children: ReactNode
}

// A screen reader and the arrow keys walk through the cells of this map.
export function HeatMapRoot(props: HeatMapRootProps) {
  const map = useHeatMapState(props, {
    lowest: props.lowestRow,
    tallest: props.tallestRow,
  })
  const { cell, grid, setHeldCell } = map
  const { label, style, entrance } = props

  if (map.isEmpty) {
    return (
      <Entrance preset={entrance} style={style}>
        {props.renderEmpty(map.words.noData)}
      </Entrance>
    )
  }

  const spokenCell = cell ?? { row: 0, column: 0 }
  const spokenValue = map.readValue(spokenCell)
  const spokenWords = `${map.writeTitle(spokenCell)}: ${map.writeValue(spokenValue)}`

  function measureWidth(event: LayoutChangeEvent) {
    map.setWidth(event.nativeEvent.layout.width)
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
      isRightToLeft: map.isRightToLeft,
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

  return (
    <HeatMapContext value={map}>
      <Entrance preset={entrance} style={style}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          {...describeSpokenPlace({
            place: spokenCell.row * grid.columnCount + spokenCell.column,
            placeCount: grid.rowCount * grid.columnCount,
            words: spokenWords,
          })}
          accessible={true}
          onAccessibilityAction={handleAccessibilityAction}
          onBlur={stopReading}
          onFocus={startReading}
          onKeyDown={handleKeyDown}
          onLayout={measureWidth}
          role="slider"
          style={props.mapStyle}
          tabIndex={0}
        >
          {props.children}
        </View>
      </Entrance>
    </HeatMapContext>
  )
}

// One box per row, as high as its cells, for the name of the row.
export function HeatMapRowNames({
  style,
  rowStyle,
  renderName,
}: {
  style: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  renderName: (name: string, isRead: boolean) => ReactNode
}) {
  const { rows, cell, cellHeight } = useHeatMap()

  return (
    <View style={style}>
      {rows.map(function showRowName(name, row) {
        return (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: two rows may have the same name, their place is what tells them apart
            key={row}
            style={[rowStyle, { height: cellHeight }]}
          >
            {renderName(name, cell?.row == row)}
          </View>
        )
      })}
    </View>
  )
}

export function HeatMapPlot({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { gridHeight } = useHeatMap()

  return <View style={[style, { height: gridHeight }]}>{children}</View>
}

export function HeatMapGrid({
  mirroredStyle,
}: {
  mirroredStyle: StyleProp<ViewStyle>
}) {
  const map = useHeatMap()

  if (map.isMeasured == false) {
    return null
  }

  return (
    <CrossFade
      milliseconds={CHANGE_MILLISECONDS}
      name={`${map.grid.rowCount} x ${map.grid.columnCount}`}
    >
      <View aria-hidden={true} style={map.isRightToLeft && mirroredStyle}>
        <Grid />
      </View>
    </CrossFade>
  )
}

// One area per row that takes the finger and the mouse.
export function HeatMapTouch() {
  const map = useHeatMap()
  const { rows, setHeldCell, cellHeight } = map

  if (map.isMeasured == false) {
    return null
  }

  return (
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
              isRightToLeft={map.isRightToLeft}
              onSlotChange={readRow}
              size={{
                width: map.plotWidth,
                height: cellHeight,
                pad: 0,
                peak: 1,
              }}
              slotCount={map.grid.columnCount}
            />
          </View>
        )
      })}
    </View>
  )
}

export function HeatMapColumnNames({ style }: { style: StyleProp<ViewStyle> }) {
  const { columns, plotWidth, isMeasured } = useHeatMap()
  const columnsView = describeWindowView({
    shownWindow: { first: 0, count: columns.length },
    labels: columns,
    plotWidth,
  })

  return (
    <View style={style}>
      {isMeasured && (
        <ChartWindowLabels
          labels={columns}
          plotWidth={plotWidth}
          view={columnsView}
        />
      )}
    </View>
  )
}

export function HeatMapReadLegend() {
  const map = useHeatMap()
  let readValueNow: HeatValue | undefined

  if (map.cell != null) {
    readValueNow = map.readValue(map.cell)
  }

  return (
    <HeatMapLegend
      formatValue={map.formatValue}
      isRightToLeft={map.isRightToLeft}
      scale={map.scale}
      value={readValueNow}
    />
  )
}

export interface ReadCell {
  title: string
  words: string
  // The ring around the cell that is read.
  ring: ViewStyle
  // Where the label stands: always above the cell, where the finger is not.
  labelPlace: ViewStyle
  isMeasured: boolean
  measureLabel: (event: LayoutChangeEvent) => void
  value: HeatValue
  scale: HeatScale
}

interface HeatMapReadingProps {
  style: StyleProp<ViewStyle>
  ringRoom: number
  labelLift: number
  children: (readCell: ReadCell) => ReactNode
}

export function HeatMapReading(props: HeatMapReadingProps) {
  const map = useHeatMap()

  if (map.isMeasured == false || map.cell == null) {
    return null
  }

  return <CellReading {...props} cell={map.cell} />
}

function CellReading({
  cell,
  style,
  ringRoom,
  labelLift,
  children,
}: HeatMapReadingProps & { cell: HeatCell }) {
  const map = useHeatMap()
  const { cellWidth, cellHeight, plotWidth, gridHeight } = map
  const [labelWidth, setLabelWidth] = useState(0)
  const center = (cell.column + 0.5) * cellWidth
  const top = cell.row * cellHeight
  const lastStart = Math.max(0, plotWidth - labelWidth)
  const start = Math.min(lastStart, Math.max(0, center - labelWidth / 2))
  const value = map.readValue(cell)

  function measureLabel(event: LayoutChangeEvent) {
    setLabelWidth(event.nativeEvent.layout.width)
  }

  const readCell = {
    title: map.writeTitle(cell),
    words: map.writeValue(value),
    ring: {
      top: top - ringRoom,
      start: cell.column * cellWidth - ringRoom,
      width: cellWidth + ringRoom * 2,
      height: cellHeight + ringRoom * 2,
    },
    labelPlace: { start, bottom: gridHeight - top + labelLift },
    isMeasured: labelWidth > 0,
    measureLabel,
    value,
    scale: map.scale,
  }

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, style]}>
      {children(readCell)}
    </View>
  )
}

// The mark of one amount, drawn alone beside its words.
export function HeatSwatch({
  value,
  scale,
  side,
}: {
  value: number
  scale: HeatScale
  side: number
}) {
  return (
    <Svg height={side} width={side}>
      <HeatMark
        cellHeight={side}
        cellWidth={side}
        center={{ x: side / 2, y: side / 2 }}
        heat={readHeat(value, scale)}
        strength={1}
      />
    </Svg>
  )
}

// The app may send short rows or something that is no number, and every cell
// needs an answer.
function fillGrid(values: HeatValues, rowCount: number, columnCount: number) {
  const rowPlaces = Array.from({ length: rowCount }).keys()

  return Array.from(rowPlaces, function fillRow(row) {
    const columnPlaces = Array.from({ length: columnCount }).keys()

    return Array.from(columnPlaces, function readCell(column) {
      const value = values[row]?.[column] ?? null

      if (value != null && Number.isFinite(value) == false) {
        return null
      }

      return value
    })
  })
}

function Grid() {
  const { fullValues, scale, grid, cellWidth, cellHeight } = useHeatMap()
  const { rowCount, columnCount } = grid
  const target = describeHeatMoment(fullValues, scale)
  const moment = useGlide({
    start: { ...target, growth: 0 },
    target,
    mix: mixHeatMoments,
  })

  function readCenter(row: number, column: number) {
    return { x: (column + 0.5) * cellWidth, y: (row + 0.5) * cellHeight }
  }

  const filledCenters = fullValues.flatMap(function listFilled(rowValues, row) {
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
