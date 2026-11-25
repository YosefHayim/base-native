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

function BackgroundGrid({ width, height }: PatternBox) {
  function pickHorizontal(offset: number) {
    return { offset, width }
  }

  function pickVertical(offset: number) {
    return { height, offset }
  }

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
  function pickDot(column: number) {
    return { column }
  }

  function pickRowDots(rowOffset: number) {
    const columns = dotColumns.map(pickDot)

    function placeDot(column: { column: number }) {
      return { column: column.column, rowOffset }
    }

    return columns.map(placeDot)
  }

  const dots = dotRows.flatMap(pickRowDots)

  return (
    <Svg height={height} width={width}>
      {dots.map(showDot)}
    </Svg>
  )
}

function showRing(ring: { radius: number }) {
  const ringCenterX = 80
  const ringCenterY = 60

  return (
    <Circle
      key={ring.radius}
      cx={ringCenterX}
      cy={ringCenterY}
      fill="none"
      r={ring.radius}
      stroke={theme.border}
    />
  )
}

function BackgroundCircles({ width, height }: PatternBox) {
  function pickRing(radius: number) {
    return { radius }
  }

  const rings = circleRadii.map(pickRing)

  return (
    <Svg height={height} width={width}>
      {rings.map(showRing)}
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

const horizontalOffsets = [20, 40, 60, 80, 100]
const verticalOffsets = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220]
const dotColumns = [16, 40, 64, 88, 112, 136, 160, 184, 208]
const dotRows = [24, 48, 72, 96]
const circleRadii = [28, 48, 72]
