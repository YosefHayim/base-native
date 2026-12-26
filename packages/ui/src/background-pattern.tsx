import { View } from 'react-native'
import Svg, { Circle, Line } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type BackgroundPatternKind = 'grid' | 'dots' | 'circles'

interface PatternBox {
  width: number
  height: number
}

interface BackgroundPatternProps {
  kind?: BackgroundPatternKind
  width?: number
  height?: number
  entrance?: EntrancePreset
}

function showHorizontalLine(line: { offset: number; width: number }) {
  return (
    <Line
      key={`h-${line.offset}`}
      stroke={theme.border}
      x1={0}
      x2={line.width}
      y1={line.offset}
      y2={line.offset}
    />
  )
}

function showVerticalLine(line: { height: number; offset: number }) {
  return (
    <Line
      key={`v-${line.offset}`}
      stroke={theme.border}
      x1={line.offset}
      x2={line.offset}
      y1={0}
      y2={line.height}
    />
  )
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
  function pickHorizontal(offset: number) {
    return { offset, width }
  }

  function pickVertical(offset: number) {
    return { height, offset }
  }

  const horizontalOffsets = listCentredOffsets(height, GRID_SPACING)
  const verticalOffsets = listCentredOffsets(width, GRID_SPACING)
  const horizontalLines = horizontalOffsets.map(pickHorizontal)
  const verticalLines = verticalOffsets.map(pickVertical)

  return (
    <Svg height={height} width={width}>
      {horizontalLines.map(showHorizontalLine)}
      {verticalLines.map(showVerticalLine)}
    </Svg>
  )
}

function showDot(dot: { column: number; rowOffset: number }) {
  const dotRadius = 3

  return (
    <Circle
      key={`${dot.rowOffset}-${dot.column}`}
      cx={dot.column}
      cy={dot.rowOffset}
      fill={theme.border}
      r={dotRadius}
    />
  )
}

function BackgroundDots({ width, height }: PatternBox) {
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
      {dots.map(showDot)}
    </Svg>
  )
}

function BackgroundCircles({ width, height }: PatternBox) {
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
        stroke={theme.border}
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
}: PatternBox & { kind: BackgroundPatternKind }) {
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
  kind = 'grid',
  width,
  height,
  entrance = 'rise',
}: BackgroundPatternProps) {
  const defaultPatternWidth = 240
  const defaultPatternHeight = 120
  const drawnWidth = width ?? defaultPatternWidth
  const drawnHeight = height ?? defaultPatternHeight
  const patternFrame = { width: drawnWidth, height: drawnHeight }

  return (
    <Entrance preset={entrance} style={patternFrame}>
      <View style={patternFrame}>
        <BackgroundMark height={drawnHeight} kind={kind} width={drawnWidth} />
      </View>
    </Entrance>
  )
}

const GRID_SPACING = 20
const DOT_SPACING = 24
const RING_SPACING = 24
