import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line, Polygon } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export interface RadarScore {
  label: string
  portion: number
}

interface RadarChartProps {
  scores: readonly RadarScore[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface RadarRingDrawn {
  outline: string
  portion: number
}

interface RadarSpokeDrawn {
  label: string
  x: number
  y: number
}

interface RadarLabelPlaced {
  label: string
  left: number
  top: number
}

function showRing(ring: RadarRingDrawn) {
  return (
    <Polygon
      key={ring.portion}
      fill={theme.transparent}
      points={ring.outline}
      stroke={theme.border}
      strokeWidth={GRID_STROKE}
    />
  )
}

function showSpoke(spoke: RadarSpokeDrawn) {
  return (
    <Line
      key={spoke.label}
      stroke={theme.border}
      strokeWidth={GRID_STROKE}
      x1={chartCenter}
      x2={spoke.x}
      y1={chartCenter}
      y2={spoke.y}
    />
  )
}

function showScoreLabel(placed: RadarLabelPlaced) {
  const place = {
    left: placed.left,
    top: placed.top,
  }

  return (
    <Text key={placed.label} style={[looks.label, place]}>
      {placed.label}
    </Text>
  )
}

export function RadarChart({
  scores,
  style,
  entrance = 'rise',
}: RadarChartProps) {
  const hasNoScores = scores.length == 0

  if (hasNoScores) {
    return (
      <Entrance preset={entrance} style={[looks.chart, style]}>
        <View style={[looks.chart, style]} />
      </Entrance>
    )
  }

  const scoreCount = scores.length

  function readRing(portion: number): RadarRingDrawn {
    const points: RadarPoint[] = []

    for (let index = 0; index < scoreCount; index += 1) {
      const point = readRadarPoint({
        center: chartCenter,
        radius: CHART_RADIUS,
        index,
        count: scoreCount,
        portion,
      })

      points.push(point)
    }

    const outline = joinRadarPoints(points)

    return {
      outline,
      portion,
    }
  }

  function readSpoke(score: RadarScore, index: number): RadarSpokeDrawn {
    const point = readRadarPoint({
      center: chartCenter,
      radius: CHART_RADIUS,
      index,
      count: scoreCount,
      portion: FULL_REACH,
    })

    return {
      label: score.label,
      x: point.x,
      y: point.y,
    }
  }

  function readScorePoint(score: RadarScore, index: number): RadarPoint {
    const point = readRadarPoint({
      center: chartCenter,
      radius: CHART_RADIUS,
      index,
      count: scoreCount,
      portion: score.portion,
    })

    return point
  }

  function placeScoreLabel(score: RadarScore, index: number): RadarLabelPlaced {
    const point = readRadarPoint({
      center: chartCenter,
      radius: labelRadius,
      index,
      count: scoreCount,
      portion: FULL_REACH,
    })

    const left = point.x - labelBoxHalf
    const top = point.y - labelLineHalf

    return {
      label: score.label,
      left,
      top,
    }
  }

  const rings = ringPortions.map(readRing)
  const spokes = scores.map(readSpoke)
  const scorePointList = scores.map(readScorePoint)
  const scoreOutline = joinRadarPoints(scorePointList)

  const labels = scores.map(placeScoreLabel)
  const chartLabel = readChartLabel(scores)

  return (
    <Entrance preset={entrance} style={[looks.chart, style]}>
      <View
        accessibilityLabel={chartLabel}
        accessible={true}
        style={[looks.chart, style]}
      >
        <Svg height={chartSide} width={chartSide}>
          {rings.map(showRing)}

          {spokes.map(showSpoke)}

          <Polygon
            fill={theme.primary}
            fillOpacity={0.16}
            points={scoreOutline}
            stroke={theme.primary}
            strokeLinejoin="round"
            strokeWidth={SCORE_STROKE}
          />
        </Svg>

        {labels.map(showScoreLabel)}
      </View>
    </Entrance>
  )
}

const CHART_RADIUS = 104

const LABEL_LINE_HEIGHT = 18

const EDGE_PAD = 2

const labelLineHalf = LABEL_LINE_HEIGHT / 2
const labelBoxHalf = 96 / 2
const labelRadius = CHART_RADIUS + 14 + labelLineHalf
const chartSide = (labelRadius + labelBoxHalf + EDGE_PAD) * 2

const looks = StyleSheet.create({
  chart: {
    height: chartSide,
    width: chartSide,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    height: LABEL_LINE_HEIGHT,
    lineHeight: LABEL_LINE_HEIGHT,
    position: 'absolute',
    textAlign: 'center',
    width: 96,
  },
})

function joinCoordinate(point: RadarPoint): string {
  return `${point.x},${point.y}`
}

function joinRadarPoints(points: readonly RadarPoint[]): string {
  const coordinates = points.map(joinCoordinate)

  return coordinates.join(' ')
}

function readScoreSummary(score: RadarScore): string {
  const percentScale = 100
  const percent = Math.round(score.portion * percentScale)

  return `${score.label} ${percent}`
}

function readChartLabel(scores: readonly RadarScore[]): string {
  const summaries = scores.map(readScoreSummary)

  return summaries.join('. ')
}
const GRID_STROKE = 1
const SCORE_STROKE = 2

const FULL_REACH = 1
const chartCenter = chartSide / 2

const ringPortions = [0.25, 0.5, 0.75, FULL_REACH]

interface RadarPoint {
  x: number
  y: number
}

interface RadarPointPlace {
  center: number
  radius: number
  index: number
  count: number
  portion: number
}

export function readRadarPoint(place: RadarPointPlace): RadarPoint {
  const fullTurn = Math.PI * 2
  const spokeTurn = (place.index / place.count) * fullTurn
  const reach = place.radius * place.portion

  // Angle zero is up, and the next spoke goes clockwise.
  const x = place.center + reach * Math.sin(spokeTurn)
  const y = place.center - reach * Math.cos(spokeTurn)

  return { x, y }
}
