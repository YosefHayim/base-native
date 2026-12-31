import { StyleSheet, View } from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useGlide } from '../../hooks/use-glide'
import {
  LevelLines,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  TickColumn,
} from '../chart/axis'
import { mixRangeScales, type RangeScale, writeRangeTick } from '../chart/range'
import { ReadingArea } from '../chart/reading'
import { type PlotSize, readAmountY, readSlotCenter } from '../chart/scale'
import { SeriesBox } from '../chart/series-box'
import {
  type BarsAndLineMoment,
  drawLine,
  type LineAmount,
  mixBarsAndLine,
  placeBar,
  placeLineDots,
} from './places'

export interface PlotDrawing {
  // A field with only a line has no bars, and the other way round.
  bars: readonly number[]
  line: readonly LineAmount[]
  barColor: string
  lineColor: string
}

interface PlotReading {
  slot: number | null
  slotCount: number
  isRightToLeft: boolean
  onSlotChange: (slot: number | null) => void
}

interface BarsWithLinePlotProps {
  drawing: PlotDrawing
  targetScale: RangeScale
  height: number
  plotWidth: number
  reading: PlotReading
}

interface DrawingProps {
  drawing: PlotDrawing
  slotCount: number
  size: PlotSize
  readSlot: number | null
}

const LINE_THICKNESS = 2
// Keeps the line apart from the bars that it runs over.
const LINE_EDGE = 2
const DOT_RADIUS = 4

export function BarsWithLinePlot({
  drawing,
  targetScale,
  height,
  plotWidth,
  reading,
}: BarsWithLinePlotProps) {
  const styles = useStyles(createStyles)
  const { slot, slotCount, isRightToLeft, onSlotChange } = reading
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixRangeScales,
  })
  const size: PlotSize = {
    width: plotWidth,
    height,
    pad: PLOT_PAD,
    peak: scale.peak,
    floor: scale.floor,
  }
  const isMeasured = plotWidth > 0

  function writeTick(amount: number) {
    return writeRangeTick(amount, scale)
  }

  return (
    <View style={styles.row}>
      <View style={[styles.ticks, { height }]}>
        <TickColumn scale={scale} size={size} writeAmount={writeTick} />
      </View>

      <View style={[styles.plot, { height }]}>
        <LevelLines scale={scale} size={size} />

        {scale.floor < 0 && scale.peak > 0 && (
          <View style={[styles.zeroLine, { top: readAmountY(0, size) }]} />
        )}

        {isMeasured && slot != null && (
          <View
            style={[
              styles.readingLine,
              {
                start: readSlotCenter({ slot, slotCount, room: plotWidth }),
              },
            ]}
          />
        )}

        {isMeasured && (
          <View
            aria-hidden={true}
            style={[styles.drawing, isRightToLeft && styles.mirrored]}
          >
            <Drawing
              drawing={drawing}
              // Another number of bars is another drawing.
              key={slotCount}
              readSlot={slot}
              size={size}
              slotCount={slotCount}
            />
          </View>
        )}

        {isMeasured && (
          <ReadingArea
            axis="vertical"
            isRightToLeft={isRightToLeft}
            onSlotChange={onSlotChange}
            size={size}
            slotCount={slotCount}
          />
        )}
      </View>
    </View>
  )
}

function Drawing({ drawing, slotCount, size, readSlot }: DrawingProps) {
  const design = useDesign()
  const target: BarsAndLineMoment = {
    bars: drawing.bars,
    line: drawing.line,
    reach: 1,
  }
  const moment = useGlide({
    start: { ...target, reach: 0 },
    target,
    mix: mixBarsAndLine,
  })
  const { path, lonelyDots } = drawLine(moment.line, size)

  const readDots = placeLineDots(moment.line, size).filter(
    function isRead(dot) {
      return dot.slot == readSlot
    },
  )

  return (
    <Svg height={size.height} width={size.width}>
      {moment.bars.map(function showBar(amount, slot) {
        const box = placeBar({
          amount,
          slot,
          slotCount,
          reach: moment.reach,
          size,
        })
        const barName = `bar-${slot}`

        return (
          <SeriesBox
            key={barName}
            box={box}
            color={drawing.barColor}
            seriesIndex={0}
          />
        )
      })}

      <G opacity={moment.reach}>
        <Path
          d={path}
          fill="none"
          stroke={design.background}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={LINE_THICKNESS + LINE_EDGE * 2}
        />
        <Path
          d={path}
          fill="none"
          stroke={drawing.lineColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={LINE_THICKNESS}
        />

        {[...lonelyDots, ...readDots].map(function showDot(dot, index) {
          const dotName = `dot-${index}`

          return (
            <Circle
              key={dotName}
              cx={dot.x}
              cy={dot.y}
              fill={drawing.lineColor}
              r={DOT_RADIUS}
              stroke={design.background}
              strokeWidth={LINE_EDGE}
            />
          )
        })}
      </G>
    </Svg>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    ticks: {
      width: SIDE_COLUMN_WIDTH,
    },
    plot: {
      flex: 1,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: 0,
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
    readingLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
