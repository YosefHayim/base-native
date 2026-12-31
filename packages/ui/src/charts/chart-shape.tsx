import { type ReactNode, useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { useGlide } from '../hooks/use-glide'
import { type ChartPoint, splitAtGaps, writeCurvePath } from './chart-curve'
import {
  type ChartMoment,
  describeEmptyMoment,
  describeMoment,
  mixMoments,
  type PartMoment,
} from './chart-moment'
import {
  type ChartDot,
  closeAreaPath,
  type DrawnBar,
  placeBars,
  placeDots,
  placePoints,
  writeLinePath,
  writeStepsPath,
} from './chart-places'
import {
  type ChartAxis,
  type ChartType,
  type PlotSize,
  readAmountY,
  type SeriesAmounts,
  type SeriesColors,
} from './chart-scale'
import { SeriesBox } from './chart-series-box'
import {
  readLineDash,
  readSeriesColor,
  readSeriesForm,
  SOFT_STRENGTH,
} from './chart-series-look'

interface ChartShapeProps {
  amounts: SeriesAmounts
  colors?: SeriesColors
  type: ChartType
  size: PlotSize
  axis?: ChartAxis
  // Starts empty and draws itself, instead of standing there at once.
  drawsIn: boolean
  // The small drawing of a metric: a rounded line from edge to edge.
  isSmall?: boolean
  isMirrored?: boolean
  lineWidth?: number
  // How strong the fill under an area is at its top, from 0 to 1.
  areaFillStrength?: number
}

interface ShapePartProps {
  moment: ChartMoment
  colors: SeriesColors
  size: PlotSize
  isSmall: boolean
}

interface ShapeLinePartProps extends ShapePartProps {
  lineWidth: number
}

interface ShapeFillsProps extends ShapePartProps {
  areaFillStrength: number
}

interface ShapeBarsProps extends ShapePartProps {
  axis: ChartAxis
}

interface UncoveredProps {
  children: ReactNode
  part: PartMoment
  size: PlotSize
}

interface ShapeBarProps {
  bar: DrawnBar
  passedColor: string | undefined
}

interface ShapeDotProps {
  dot: ChartDot
  passedColor: string | undefined
  dotGrowth: number
  isSmall: boolean
}

const LINE_THICKNESS = 2
const FILL_STRENGTH = 0.26
const DOT_RING = 2
const DOT_CORE = 0.45
const NO_COLORS: SeriesColors = []

export function ChartShape({
  amounts,
  colors = NO_COLORS,
  type,
  size,
  axis = 'vertical',
  drawsIn,
  isSmall = false,
  isMirrored = false,
  lineWidth = LINE_THICKNESS,
  areaFillStrength = FILL_STRENGTH,
}: ChartShapeProps) {
  const target = describeMoment({ amounts, type, isSmall })
  let start = target

  if (drawsIn) {
    start = describeEmptyMoment(target)
  }

  const moment = useGlide({ start, target, mix: mixMoments })
  const part = { moment, colors, size, isSmall }

  return (
    <View aria-hidden={true} style={isMirrored && styles.mirrored}>
      <Svg height={size.height} width={size.width}>
        <ShapeFills {...part} areaFillStrength={areaFillStrength} />
        <ShapeBars {...part} axis={axis} />
        <ShapeLines {...part} lineWidth={lineWidth} />
        <ShapeSteps {...part} lineWidth={lineWidth} />
        <ShapeDots {...part} />
      </Svg>
    </View>
  )
}

// Shows a line only as far as it is drawn.
function Uncovered({ children, part, size }: UncoveredProps) {
  const clipId = `chart-uncovered-${useId().replaceAll(':', '')}`

  if (part.strength == 0) {
    return null
  }

  if (part.reach == 1) {
    return <G opacity={part.strength}>{children}</G>
  }

  return (
    <G opacity={part.strength}>
      <Defs>
        <ClipPath id={clipId}>
          <Rect
            height={size.height}
            width={size.width * part.reach}
            x={0}
            y={0}
          />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${clipId})`}>{children}</G>
    </G>
  )
}

function ShapeFills({
  moment,
  colors,
  size,
  isSmall,
  areaFillStrength,
}: ShapeFillsProps) {
  const design = useDesign()
  const fillId = `chart-fill-${useId().replaceAll(':', '')}`
  const zeroLine = readAmountY(0, size)
  const bottom = size.height - size.pad
  const zeroPlace = (zeroLine - size.pad) / (bottom - size.pad)
  let strengthBelowZero = 0

  if (zeroPlace < 1) {
    strengthBelowZero = areaFillStrength
  }

  return (
    <Uncovered part={moment.parts.area} size={size}>
      {moment.amounts.map(function showFill(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, design, colors[seriesIndex])
        const seriesFillId = `${fillId}-${seriesIndex}`
        const points = placePoints({ amounts, size, fromEdgeToEdge: isSmall })

        const areas = splitAtGaps(points).map(function closeArea(piece) {
          return closeAreaPath(writeLine(piece, isSmall), piece, zeroLine)
        })

        return (
          <G key={seriesFillId}>
            <Defs>
              <LinearGradient
                gradientUnits="userSpaceOnUse"
                id={seriesFillId}
                x1={0}
                x2={0}
                y1={size.pad}
                y2={bottom}
              >
                <Stop
                  offset={0}
                  stopColor={color}
                  stopOpacity={areaFillStrength}
                />
                <Stop offset={zeroPlace} stopColor={color} stopOpacity={0} />
                <Stop
                  offset={1}
                  stopColor={color}
                  stopOpacity={strengthBelowZero}
                />
              </LinearGradient>
            </Defs>

            <Path d={areas.join(' ')} fill={`url(#${seriesFillId})`} />
          </G>
        )
      })}
    </Uncovered>
  )
}

function ShapeLines({
  moment,
  colors,
  size,
  isSmall,
  lineWidth,
}: ShapeLinePartProps) {
  const design = useDesign()

  return (
    <Uncovered part={moment.parts.line} size={size}>
      {moment.amounts.map(function showLine(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, design, colors[seriesIndex])
        const lineName = `line-${seriesIndex}`
        const points = placePoints({ amounts, size, fromEdgeToEdge: isSmall })

        const lines = splitAtGaps(points).map(function writePiece(piece) {
          return writeLine(piece, isSmall)
        })

        return (
          <Path
            key={lineName}
            d={lines.join(' ')}
            fill="none"
            stroke={color}
            strokeDasharray={readLineDash(seriesIndex)}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={lineWidth}
          />
        )
      })}
    </Uncovered>
  )
}

function writeLine(points: readonly ChartPoint[], isSmall: boolean): string {
  if (isSmall && points.length > 1) {
    return writeCurvePath(points)
  }

  return writeLinePath(points)
}

function ShapeSteps({ moment, colors, size, lineWidth }: ShapeLinePartProps) {
  const design = useDesign()

  return (
    <Uncovered part={moment.parts.steps} size={size}>
      {moment.amounts.map(function showSteps(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, design, colors[seriesIndex])
        const stepsName = `steps-${seriesIndex}`

        return (
          <Path
            key={stepsName}
            d={writeStepsPath(amounts, size)}
            fill="none"
            stroke={color}
            strokeDasharray={readLineDash(seriesIndex)}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={lineWidth}
          />
        )
      })}
    </Uncovered>
  )
}

function ShapeDots({ moment, colors, size, isSmall }: ShapePartProps) {
  const { strength } = moment.parts.dots

  if (strength == 0) {
    return null
  }

  const dots = placeDots({ moment, size, fromEdgeToEdge: isSmall })

  return (
    <G opacity={strength}>
      {dots.map(function showDot(dot) {
        return (
          <ShapeDot
            key={dot.name}
            dot={dot}
            dotGrowth={moment.dotGrowth}
            isSmall={isSmall}
            passedColor={colors[dot.seriesIndex]}
          />
        )
      })}
    </G>
  )
}

function ShapeDot({ dot, passedColor, dotGrowth, isSmall }: ShapeDotProps) {
  const design = useDesign()
  const color = readSeriesColor(dot.seriesIndex, design, passedColor)
  const form = readSeriesForm(dot.seriesIndex)
  const { onLine, alone } = pickDotRadii(isSmall)
  const radius = (onLine + (alone - onLine) * dotGrowth) * dot.growth
  const holeRadius = Math.max(0, radius - DOT_RING) * dotGrowth

  return (
    <G>
      <Circle cx={dot.x} cy={dot.y} fill={color} r={radius} />

      {form != 'solid' && holeRadius > 0 && (
        <Circle cx={dot.x} cy={dot.y} fill={design.background} r={holeRadius} />
      )}

      {form == 'soft' && holeRadius > 0 && (
        <Circle
          cx={dot.x}
          cy={dot.y}
          fill={color}
          fillOpacity={SOFT_STRENGTH}
          r={holeRadius}
        />
      )}

      {form == 'striped' && holeRadius > 0 && (
        <Circle cx={dot.x} cy={dot.y} fill={color} r={holeRadius * DOT_CORE} />
      )}
    </G>
  )
}

function pickDotRadii(isSmall: boolean) {
  if (isSmall) {
    return { onLine: 2, alone: 2.5 }
  }

  return { onLine: 3, alone: 5 }
}

function ShapeBars({ moment, colors, size, axis, isSmall }: ShapeBarsProps) {
  const design = useDesign()
  const { strength } = moment.parts.bars

  if (strength == 0) {
    return null
  }

  let gap = design.captionGap

  if (isSmall) {
    gap = 1.5
  }

  const bars = placeBars({ moment, axis, size, gap })

  return (
    <G opacity={strength}>
      {bars.map(function showBar(bar) {
        return (
          <ShapeBar
            key={bar.name}
            bar={bar}
            passedColor={colors[bar.seriesIndex]}
          />
        )
      })}
    </G>
  )
}

function ShapeBar({ bar, passedColor }: ShapeBarProps) {
  const design = useDesign()

  return (
    <SeriesBox
      box={bar}
      color={readSeriesColor(bar.seriesIndex, design, passedColor)}
      seriesIndex={bar.seriesIndex}
    />
  )
}

const styles = StyleSheet.create({
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})
