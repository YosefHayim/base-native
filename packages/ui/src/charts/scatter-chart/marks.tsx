import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, G, Line, Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { mixNumbers, useGlide } from '../../hooks/use-glide'
import { readAmountX, readAmountY } from '../chart/scale'
import { readSeriesColor } from '../chart/series-look'
import {
  cutTrend,
  describePlotSide,
  findTrend,
  type PlacedPoint,
  placeScatterPoints,
  readMarkForm,
  type ScatterGroup,
  type ScatterScales,
  writeMarkPath,
} from './points'

interface ScatterMarksProps {
  groups: readonly ScatterGroup[]
  scales: ScatterScales
  plotWidth: number
  plotHeight: number
  // The group that was pressed in the legend. The others step back.
  focusedName: string | null
  isMirrored: boolean
}

interface GroupSwatchProps {
  groupIndex: number
  color: string | undefined
}

interface ChosenRingProps {
  mark: PlacedPoint
  plotWidth: number
  plotHeight: number
  isMirrored: boolean
}

interface TrendProps
  extends Pick<
    ScatterMarksProps,
    'groups' | 'scales' | 'plotWidth' | 'plotHeight'
  > {
  isMirrored: boolean
}

interface MarkPaint {
  color: string
  isHollow: boolean
  design: Design
}

// A large bubble at the edge may reach over it.
const OVERHANG = 26
const QUIET_STRENGTH = 0.18
const BUBBLE_STRENGTH = 0.82
const SWATCH_SIZE = 14
const SWATCH_RADIUS = 4.6
// More marks than this do not grow one frame after the other.
const MOST_GROWING_MARKS = 300

export function readGroupColor(
  groupIndex: number,
  design: Design,
  passedColor: string | undefined,
): string {
  return readSeriesColor(groupIndex, design, passedColor)
}

// Touching draws other things on top, so these stay as they are.
export const ScatterMarks = memo(function ScatterMarks({
  groups,
  scales,
  plotWidth,
  plotHeight,
  focusedName,
  isMirrored,
}: ScatterMarksProps) {
  const design = useDesign()
  const marks = placeScatterPoints({ groups, scales, plotWidth, plotHeight })
  let firstGrowth = 0

  if (marks.length > MOST_GROWING_MARKS) {
    firstGrowth = 1
  }

  const growth = useGlide({ start: firstGrowth, target: 1, mix: mixNumbers })

  function isQuiet({ groupIndex }: PlacedPoint) {
    return focusedName != null && groups[groupIndex]?.name != focusedName
  }

  const quietMarks = marks.filter(isQuiet)
  const clearMarks = marks.filter(function isClear(mark) {
    return isQuiet(mark) == false
  })

  function showMark(mark: PlacedPoint, markIndex: number) {
    const { shape, isHollow } = readMarkForm(mark.groupIndex)
    const color = readGroupColor(
      mark.groupIndex,
      design,
      groups[mark.groupIndex]?.color,
    )
    let strength = 1

    if (mark.point.size != null) {
      strength = BUBBLE_STRENGTH
    }

    if (isQuiet(mark)) {
      strength = QUIET_STRENGTH
    }

    return (
      <G
        key={`${mark.groupIndex} ${markIndex}`}
        transform={`translate(${mark.x}, ${mark.y})`}
      >
        <Path
          d={writeMarkPath(shape, mark.radius * growth)}
          strokeLinejoin="round"
          {...paintMark({ color, isHollow, design })}
          fillOpacity={strength}
          strokeOpacity={strength}
        />
      </G>
    )
  }

  return (
    <PlotLayer
      isMirrored={isMirrored}
      plotHeight={plotHeight}
      plotWidth={plotWidth}
    >
      {quietMarks.map(showMark)}
      {clearMarks.map(showMark)}
    </PlotLayer>
  )
})

// A thin ring in the color behind it keeps two marks apart where they overlap.
function paintMark({ color, isHollow, design }: MarkPaint) {
  if (isHollow) {
    return { fill: design.background, stroke: color, strokeWidth: 2 }
  }

  return { fill: color, stroke: design.background, strokeWidth: 1.5 }
}

type PlotLayerProps = Pick<
  ScatterMarksProps,
  'plotWidth' | 'plotHeight' | 'isMirrored'
> & { children: React.ReactNode }

function PlotLayer({
  plotWidth,
  plotHeight,
  isMirrored,
  children,
}: PlotLayerProps) {
  const width = plotWidth + OVERHANG * 2
  const height = plotHeight + OVERHANG * 2

  return (
    <View
      aria-hidden={true}
      style={[styles.layer, { height }, isMirrored && styles.mirrored]}
    >
      <Svg
        height={height}
        preserveAspectRatio="none"
        viewBox={`${-OVERHANG} ${-OVERHANG} ${width} ${height}`}
        width="100%"
      >
        {children}
      </Svg>
    </View>
  )
}

// Follows the group that was pressed in the legend, because all groups together
// may go the other way.
export function ScatterTrend({
  groups,
  scales,
  plotWidth,
  plotHeight,
  isMirrored,
}: TrendProps) {
  const design = useDesign()
  const points = groups.flatMap(function readPoints(group) {
    return group.points
  })
  const trend = findTrend(points)

  if (trend == null) {
    return null
  }

  const cut = cutTrend({ trend, scales })

  if (cut == null) {
    return null
  }

  const box = { width: plotWidth, height: plotHeight }
  const acrossSize = describePlotSide(scales.across, box)
  const upSize = describePlotSide(scales.up, box)

  return (
    <PlotLayer
      isMirrored={isMirrored}
      plotHeight={plotHeight}
      plotWidth={plotWidth}
    >
      <Line
        stroke={design.mutedForeground}
        strokeDasharray="6 5"
        strokeLinecap="round"
        strokeWidth={1.5}
        x1={readAmountX(cut.start.x, acrossSize)}
        x2={readAmountX(cut.end.x, acrossSize)}
        y1={readAmountY(cut.start.y, upSize)}
        y2={readAmountY(cut.end.y, upSize)}
      />
    </PlotLayer>
  )
}

export function ChosenRing({
  mark,
  plotWidth,
  plotHeight,
  isMirrored,
}: ChosenRingProps) {
  const design = useDesign()

  return (
    <PlotLayer
      isMirrored={isMirrored}
      plotHeight={plotHeight}
      plotWidth={plotWidth}
    >
      <Circle
        cx={mark.x}
        cy={mark.y}
        fill="none"
        r={mark.radius + 5}
        stroke={design.foreground}
        strokeWidth={1.5}
      />
    </PlotLayer>
  )
}

export function GroupSwatch({ groupIndex, color }: GroupSwatchProps) {
  const design = useDesign()
  const { shape, isHollow } = readMarkForm(groupIndex)
  const half = SWATCH_SIZE / 2

  return (
    <Svg
      height={SWATCH_SIZE}
      viewBox={`${-half} ${-half} ${SWATCH_SIZE} ${SWATCH_SIZE}`}
      width={SWATCH_SIZE}
    >
      <Path
        d={writeMarkPath(shape, SWATCH_RADIUS)}
        strokeLinejoin="round"
        {...paintMark({
          color: readGroupColor(groupIndex, design, color),
          isHollow,
          design,
        })}
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: -OVERHANG,
    start: -OVERHANG,
    end: -OVERHANG,
    pointerEvents: 'none',
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})
