import { useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { ADJUST_ACTIONS } from '../device/adjust-actions'
import { CHANGE_MILLISECONDS, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { CrossFade } from '../motion/cross-fade'
import { writeKnownAmount } from './chart-amounts'
import {
  ChartLegendRow,
  LABEL_LINE_HEIGHT,
  LabelRow,
  LevelLines,
  PLOT_HEIGHT,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  SideLabels,
  TickColumn,
  TickRow,
  UprightLines,
  ZeroLine,
} from './chart-axis'
import type { ChartDrawingLook } from './chart-parts'
import { describeChartScale } from './chart-range'
import {
  ChartReadingMark,
  type FormatValue,
  ReadingArea,
  writeReading,
} from './chart-reading'
import {
  type ChartAxis,
  type ChartSeries,
  type ChartType,
  listAmounts,
  listColors,
  listLabels,
  mixScales,
  type PlotSize,
  writeTick,
} from './chart-scale'
import { isDrawnAsLine } from './chart-series-look'
import { ChartShape } from './chart-shape'

interface ChartFrameProps {
  series: readonly ChartSeries[]
  type: ChartType
  axis: ChartAxis
  formatValue: FormatValue
  // How the axis writes its numbers.
  formatTick?: FormatValue | undefined
  gap: ViewStyle['gap']
  // Some charts stay this small in a wider box.
  widest: number | undefined
  drawingLook: ChartDrawingLook
}

interface ReadingStep {
  slot: number | null
  slotCount: number
  isRightToLeft: boolean
}

const WIDEST_PLOT = 264

export const WIDEST_CHART = SIDE_COLUMN_WIDTH + WIDEST_PLOT

export function ChartFrame({
  series,
  type,
  axis,
  formatValue,
  formatTick = writeTick,
  gap,
  widest,
  drawingLook,
}: ChartFrameProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [slot, setSlot] = useState<number | null>(null)
  const labels = listLabels(series)
  const amounts = listAmounts(series)
  const slotCount = labels.length
  const isLine = isDrawnAsLine(type)

  const targetScale = describeChartScale(series, type)
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixScales,
  })
  const size: PlotSize = {
    width: width - SIDE_COLUMN_WIDTH,
    height: PLOT_HEIGHT,
    pad: PLOT_PAD,
    floor: scale.floor,
    peak: scale.peak,
  }

  // Another number of points is another drawing, so the two cross-fade.
  const shapeName = amounts.map(readLength).join('-')
  const [firstShapeName, setFirstShapeName] = useState<string | null>(shapeName)

  if (firstShapeName != null && firstShapeName != shapeName) {
    setFirstShapeName(null)
  }

  // Nothing is drawn at a guessed width. The room is there from the start.
  const isMeasured = size.width > 0

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function startReading() {
    setSlot(slot ?? slotCount - 1)
  }

  function stopReading() {
    setSlot(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextSlot = readKeySlot(event.nativeEvent.key, {
      slot,
      slotCount,
      isRightToLeft,
    })

    if (nextSlot == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    setSlot(nextSlot)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      setSlot(stepSlot({ slot, slotCount }, 1))
    }

    if (event.nativeEvent.actionName == 'decrement') {
      setSlot(stepSlot({ slot, slotCount }, -1))
    }
  }

  const spokenSlot = Math.min(slot ?? slotCount - 1, slotCount - 1)
  const spokenReading = writeReading(series, spokenSlot, formatValue)

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      return {
        'aria-valuemin': 1,
        'aria-valuemax': slotCount,
        'aria-valuenow': spokenSlot + 1,
        'aria-valuetext': spokenReading,
      }
    }

    return { 'aria-valuetext': spokenReading }
  }

  const plot = (
    <>
      {isMeasured && (
        <CrossFade milliseconds={CHANGE_MILLISECONDS} name={shapeName}>
          <ChartShape
            amounts={amounts}
            areaFillStrength={drawingLook.areaFillStrength}
            axis={axis}
            lineWidth={drawingLook.lineWidth}
            colors={listColors(series)}
            drawsIn={shapeName == firstShapeName}
            isMirrored={isRightToLeft}
            size={size}
            type={type}
          />
        </CrossFade>
      )}

      {isMeasured && scale.floor < 0 && <ZeroLine axis={axis} size={size} />}

      {isMeasured && (
        <ReadingArea
          axis={axis}
          isRightToLeft={isRightToLeft}
          onSlotChange={setSlot}
          size={size}
          slotCount={slotCount}
        />
      )}

      {isMeasured && (
        <ChartReadingMark
          axis={axis}
          formatValue={formatValue}
          isLine={isLine}
          series={series}
          size={size}
          slot={slot}
          slotCount={slotCount}
        />
      )}
    </>
  )

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={writeSummary(series, formatValue)}
      {...describeForScreenReader()}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onBlur={stopReading}
      onFocus={startReading}
      onKeyDown={handleKeyDown}
      onLayout={measureWidth}
      role="slider"
      style={[styles.drawing, { maxWidth: widest }, gap != null && { gap }]}
      tabIndex={0}
    >
      <CrossFade milliseconds={CHANGE_MILLISECONDS} name={`legend-${isLine}`}>
        <ChartLegendRow isLine={isLine} series={series} />
      </CrossFade>

      {axis == 'vertical' && (
        <>
          <View style={styles.plotRow}>
            <TickColumn scale={scale} size={size} writeAmount={formatTick} />

            <View style={styles.plot}>
              <LevelLines
                lineStyle={drawingLook.gridLineStyle}
                scale={scale}
                size={size}
              />
              {plot}
            </View>
          </View>

          <CrossFade
            milliseconds={CHANGE_MILLISECONDS}
            name={labels.join(', ')}
            style={styles.labels}
          >
            <LabelRow labels={labels} plotWidth={size.width} />
          </CrossFade>
        </>
      )}

      {axis == 'horizontal' && (
        <>
          <View style={styles.plotRow}>
            <SideLabels labels={labels} />

            <View style={styles.plot}>
              <UprightLines
                lineStyle={drawingLook.gridLineStyle}
                scale={scale}
                size={size}
              />
              {plot}
            </View>
          </View>

          <TickRow scale={scale} size={size} />
        </>
      )}
    </View>
  )
}

function readLength(list: readonly unknown[]): number {
  return list.length
}

export function readKeySlot(
  key: string,
  { slot, slotCount, isRightToLeft }: ReadingStep,
): number | null {
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return stepSlot({ slot, slotCount }, stepRight)

    case 'ArrowLeft':
      return stepSlot({ slot, slotCount }, -stepRight)

    case 'ArrowDown':
      return stepSlot({ slot, slotCount }, 1)

    case 'ArrowUp':
      return stepSlot({ slot, slotCount }, -1)

    case 'Home':
      return 0

    case 'End':
      return slotCount - 1
  }

  return null
}

function stepSlot(
  { slot, slotCount }: Pick<ReadingStep, 'slot' | 'slotCount'>,
  step: number,
): number {
  const lastSlot = slotCount - 1

  if (slot == null) {
    return lastSlot
  }

  return Math.min(lastSlot, Math.max(0, slot + step))
}

function writeSummary(
  series: readonly ChartSeries[],
  formatValue: FormatValue,
): string {
  const summaries = series.map(function writeSeries(oneSeries) {
    const readings = oneSeries.readings.map(function writeAmount(reading) {
      return `${reading.label} ${writeKnownAmount(reading.amount, formatValue)}`
    })

    return `${oneSeries.name}: ${readings.join(', ')}`
  })

  return summaries.join('. ')
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    drawing: {
      width: '100%',
      flexGrow: 1,
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      // The label of a reading may be taller than the plot.
      zIndex: 1,
    },
    plot: {
      flex: 1,
      height: PLOT_HEIGHT,
    },
    labels: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
    },
  })

  return styles
}

prepareStyles(createStyles)
