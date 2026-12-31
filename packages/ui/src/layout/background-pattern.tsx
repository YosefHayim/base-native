import { type StyleProp, View, type ViewStyle } from 'react-native'
import Svg, { Circle, Line } from 'react-native-svg'
import { useDesign } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'

export type BackgroundPatternVariant = 'grid' | 'dots' | 'circles'

interface PatternBox {
  width: number
  height: number
}

interface BackgroundPatternProps {
  variant?: BackgroundPatternVariant
  width?: number
  height?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Centres the marks, so both edges of the frame get the same margin.
function listCentredOffsets(length: number, spacing: number): number[] {
  const count = Math.floor(length / spacing)
  const firstOffset = (length - (count - 1) * spacing) / 2

  return Array.from({ length: count }, function placeOffset(_, position) {
    return firstOffset + position * spacing
  })
}

function BackgroundGrid({ width, height }: PatternBox) {
  const design = useDesign()
  const horizontalOffsets = listCentredOffsets(height, GRID_SPACING)
  const verticalOffsets = listCentredOffsets(width, GRID_SPACING)

  return (
    <Svg height={height} width={width}>
      {horizontalOffsets.map(function showHorizontalLine(offset) {
        return (
          <Line
            key={`h-${offset}`}
            stroke={design.border}
            x1={0}
            x2={width}
            y1={offset}
            y2={offset}
          />
        )
      })}
      {verticalOffsets.map(function showVerticalLine(offset) {
        return (
          <Line
            key={`v-${offset}`}
            stroke={design.border}
            x1={offset}
            x2={offset}
            y1={0}
            y2={height}
          />
        )
      })}
    </Svg>
  )
}

function BackgroundDots({ width, height }: PatternBox) {
  const design = useDesign()
  const dotRadius = 3
  const dotColumns = listCentredOffsets(width, DOT_SPACING)
  const dotRows = listCentredOffsets(height, DOT_SPACING)

  function pickRowDots(rowOffset: number) {
    return dotColumns.map(function placeDot(column) {
      return { column, rowOffset }
    })
  }

  const dots = dotRows.flatMap(pickRowDots)

  return (
    <Svg height={height} width={width}>
      {dots.map(function showDot(dot) {
        return (
          <Circle
            key={`${dot.rowOffset}-${dot.column}`}
            cx={dot.column}
            cy={dot.rowOffset}
            fill={design.border}
            r={dotRadius}
          />
        )
      })}
    </Svg>
  )
}

function BackgroundCircles({ width, height }: PatternBox) {
  const design = useDesign()
  const centerX = width / 2
  const centerY = height / 2
  // Rings run out to the corners, so the whole frame is covered.
  const cornerDistance = Math.hypot(centerX, centerY)
  const ringCount = Math.floor(cornerDistance / RING_SPACING)

  const radii = Array.from(
    { length: ringCount },
    function sizeRing(_, position) {
      return (position + 1) * RING_SPACING
    },
  )

  function showRing(radius: number) {
    return (
      <Circle
        key={radius}
        cx={centerX}
        cy={centerY}
        fill="none"
        r={radius}
        stroke={design.border}
      />
    )
  }

  return (
    <Svg height={height} width={width}>
      {radii.map(showRing)}
    </Svg>
  )
}

function BackgroundMark({
  kind,
  width,
  height,
}: PatternBox & { kind: BackgroundPatternVariant }) {
  switch (kind) {
    case 'grid':
      return <BackgroundGrid height={height} width={width} />

    case 'dots':
      return <BackgroundDots height={height} width={width} />

    case 'circles':
      return <BackgroundCircles height={height} width={width} />
  }
}

export function BackgroundPattern({
  variant = 'grid',
  width,
  height,
  style,
  entrance,
}: BackgroundPatternProps) {
  const defaultPatternWidth = 240
  const defaultPatternHeight = 120
  const drawnWidth = width ?? defaultPatternWidth
  const drawnHeight = height ?? defaultPatternHeight
  const patternFrame = { width: drawnWidth, height: drawnHeight }

  return (
    <Entrance preset={entrance} style={[patternFrame, style]}>
      <View style={patternFrame}>
        <BackgroundMark
          height={drawnHeight}
          kind={variant}
          width={drawnWidth}
        />
      </View>
    </Entrance>
  )
}

const GRID_SPACING = 20
const DOT_SPACING = 24
const RING_SPACING = 24
