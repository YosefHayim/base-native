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

import { writeCurvePath } from './chart-curve'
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
} from './chart-scale'
import {
  BAR_OUTLINE,
  isHollowSeries,
  readLineDash,
  readSeriesColor,
} from './chart-swatch'
import { useTheme } from './theme-provider'
import { useGlide } from './use-glide'

interface ChartShapeProps {
  amounts: SeriesAmounts
  type: ChartType
  size: PlotSize
  axis?: ChartAxis
  // Starts empty and draws itself, instead of standing there at once.
  drawsIn: boolean
  // The small drawing of a metric: a rounded line from edge to edge.
  isSmall?: boolean
  isMirrored?: boolean
}

interface ShapePartProps {
  moment: ChartMoment
  size: PlotSize
  isSmall: boolean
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
}

interface ShapeDotProps {
  dot: ChartDot
  dotGrowth: number
  isSmall: boolean
}

interface LineRequest {
  amounts: readonly number[]
  size: PlotSize
  isSmall: boolean
}

const LINE_THICKNESS = 2
const FILL_STRENGTH = 0.26
const DOT_RING = 2

export function ChartShape({
  amounts,
  type,
  size,
  axis = 'vertical',
  drawsIn,
  isSmall = false,
  isMirrored = false,
}: ChartShapeProps) {
  const target = describeMoment({ amounts, type, isSmall })
  let start = target

  if (drawsIn) {
    start = describeEmptyMoment(target)
  }

  const moment = useGlide({ start, target, mix: mixMoments })
  const part = { moment, size, isSmall }

  return (
    <View aria-hidden={true} style={isMirrored && looks.mirrored}>
      <Svg height={size.height} width={size.width}>
        <ShapeFills {...part} />
        <ShapeBars {...part} axis={axis} />
        <ShapeLines {...part} />
        <ShapeSteps {...part} />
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

function ShapeFills({ moment, size, isSmall }: ShapePartProps) {
  const theme = useTheme()
  const fillId = `chart-fill-${useId().replaceAll(':', '')}`
  const zeroLine = readAmountY(0, size)

  return (
    <Uncovered part={moment.parts.area} size={size}>
      {moment.amounts.map(function showFill(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, theme)
        const seriesFillId = `${fillId}-${seriesIndex}`
        const points = placePoints({ amounts, size, fromEdgeToEdge: isSmall })
        const line = writeSeriesLine({ amounts, size, isSmall })

        return (
          <G key={seriesFillId}>
            <Defs>
              <LinearGradient
                gradientUnits="userSpaceOnUse"
                id={seriesFillId}
                x1={0}
                x2={0}
                y1={size.pad}
                y2={zeroLine}
              >
                <Stop
                  offset={0}
                  stopColor={color}
                  stopOpacity={FILL_STRENGTH}
                />
                <Stop offset={1} stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            <Path
              d={closeAreaPath(line, points, zeroLine)}
              fill={`url(#${seriesFillId})`}
            />
          </G>
        )
      })}
    </Uncovered>
  )
}

function ShapeLines({ moment, size, isSmall }: ShapePartProps) {
  const theme = useTheme()

  return (
    <Uncovered part={moment.parts.line} size={size}>
      {moment.amounts.map(function showLine(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, theme)
        const lineName = `line-${seriesIndex}`

        return (
          <Path
            key={lineName}
            d={writeSeriesLine({ amounts, size, isSmall })}
            fill="none"
            stroke={color}
            strokeDasharray={readLineDash(seriesIndex)}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={LINE_THICKNESS}
          />
        )
      })}
    </Uncovered>
  )
}

function writeSeriesLine({ amounts, size, isSmall }: LineRequest): string {
  const points = placePoints({ amounts, size, fromEdgeToEdge: isSmall })

  if (isSmall && points.length > 1) {
    return writeCurvePath(points)
  }

  return writeLinePath(points)
}

function ShapeSteps({ moment, size }: ShapePartProps) {
  const theme = useTheme()

  return (
    <Uncovered part={moment.parts.steps} size={size}>
      {moment.amounts.map(function showSteps(amounts, seriesIndex) {
        const color = readSeriesColor(seriesIndex, theme)
        const stepsName = `steps-${seriesIndex}`

        return (
          <Path
            key={stepsName}
            d={writeStepsPath(amounts, size)}
            fill="none"
            stroke={color}
            strokeDasharray={readLineDash(seriesIndex)}
            strokeLinejoin="round"
            strokeWidth={LINE_THICKNESS}
          />
        )
      })}
    </Uncovered>
  )
}

function ShapeDots({ moment, size, isSmall }: ShapePartProps) {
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
          />
        )
      })}
    </G>
  )
}

function ShapeDot({ dot, dotGrowth, isSmall }: ShapeDotProps) {
  const theme = useTheme()
  const { onLine, alone } = pickDotRadii(isSmall)
  const radius = (onLine + (alone - onLine) * dotGrowth) * dot.growth
  const holeRadius = Math.max(0, radius - DOT_RING) * dotGrowth

  return (
    <G>
      <Circle
        cx={dot.x}
        cy={dot.y}
        fill={readSeriesColor(dot.seriesIndex, theme)}
        r={radius}
      />

      {isHollowSeries(dot.seriesIndex) && holeRadius > 0 && (
        <Circle cx={dot.x} cy={dot.y} fill={theme.background} r={holeRadius} />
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

function ShapeBars({ moment, size, axis, isSmall }: ShapeBarsProps) {
  const theme = useTheme()
  const { strength } = moment.parts.bars

  if (strength == 0) {
    return null
  }

  let gap = theme.captionGap

  if (isSmall) {
    gap = 1.5
  }

  const bars = placeBars({ moment, axis, size, gap })

  return (
    <G opacity={strength}>
      {bars.map(function showBar(bar) {
        return <ShapeBar key={bar.name} bar={bar} />
      })}
    </G>
  )
}

function ShapeBar({ bar }: ShapeBarProps) {
  const theme = useTheme()
  const color = readSeriesColor(bar.seriesIndex, theme)

  if (bar.width <= 0 || bar.height <= 0) {
    return null
  }

  if (isHollowSeries(bar.seriesIndex)) {
    // Drawn inside the bar, so hollow and solid bars match.
    const outline = Math.min(BAR_OUTLINE, bar.width, bar.height)

    return (
      <Rect
        fill={theme.background}
        height={bar.height - outline}
        stroke={color}
        strokeWidth={outline}
        width={bar.width - outline}
        x={bar.x + outline / 2}
        y={bar.y + outline / 2}
      />
    )
  }

  return (
    <Rect
      fill={color}
      height={bar.height}
      width={bar.width}
      x={bar.x}
      y={bar.y}
    />
  )
}

const looks = StyleSheet.create({
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})
