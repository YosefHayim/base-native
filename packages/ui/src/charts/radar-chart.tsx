import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line, Polygon } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import {
  CHANGE_MILLISECONDS,
  listZeros,
  mixAmounts,
  useGlide,
} from '../hooks/use-glide'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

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

interface RadarShape {
  radius: number
  labelRadius: number
  center: number
  labelBoxWidth: number
}

interface RadarDrawingProps {
  scores: readonly RadarScore[]
  side: number
}

export function RadarChart({ scores, style, entrance }: RadarChartProps) {
  const styles = useStyles(createStyles)
  const [side, setSide] = useState(0)

  function measureSide(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  const callerLook = StyleSheet.flatten(style)
  const boxSpan = readBoxSpan(callerLook, widestSide)

  if (scores.length == 0) {
    return (
      <Entrance preset={entrance} style={[styles.chart, boxSpan, style]}>
        <View style={styles.drawing} />
      </Entrance>
    )
  }

  const labels = scores.map(function readLabel(score) {
    return score.label
  })

  // Nothing is drawn at a guessed size, but the room is there from the start.
  const { height } = readRadarCrop(widestSide, scores.length)
  const room = { maxWidth: widestSide, aspectRatio: widestSide / height }

  return (
    <Entrance preset={entrance} style={[styles.chart, boxSpan, style]}>
      <View
        accessibilityLabel={readChartLabel(scores)}
        accessible={true}
        style={styles.drawing}
      >
        <View onLayout={measureSide} style={[styles.room, room]}>
          {side > 0 && (
            <CrossFade
              milliseconds={CHANGE_MILLISECONDS}
              name={labels.join(', ')}
            >
              <RadarDrawing scores={scores} side={side} />
            </CrossFade>
          )}
        </View>
      </View>
    </Entrance>
  )
}

function RadarDrawing({ scores, side }: RadarDrawingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shape = readRadarShape(side)
  const scoreCount = scores.length
  const { cropTop, height } = readRadarCrop(side, scoreCount)

  const portions = scores.map(function readPortion(score) {
    return score.portion
  })
  const shownPortions = useGlide({
    start: listZeros(portions),
    target: portions,
    mix: mixAmounts,
  })

  function readScorePlace(index: number, portion: number): RadarPoint {
    return readRadarPoint({
      center: shape.center,
      radius: shape.radius,
      index,
      count: scoreCount,
      portion,
    })
  }

  function readRing(portion: number): RadarRingDrawn {
    const spokePlaces = Array.from(scores.keys())
    const points = spokePlaces.map(function readRingCorner(index) {
      return readScorePlace(index, portion)
    })

    const outline = joinRadarPoints(points)

    return { outline, portion }
  }

  function readSpoke(score: RadarScore, index: number): RadarSpokeDrawn {
    const point = readScorePlace(index, fullReach)

    return { label: score.label, x: point.x, y: point.y }
  }

  function placeScoreLabel(score: RadarScore, index: number): RadarLabelPlaced {
    const point = readRadarPoint({
      center: shape.center,
      radius: shape.labelRadius,
      index,
      count: scoreCount,
      portion: fullReach,
    })

    return {
      label: score.label,
      left: point.x - shape.labelBoxWidth / 2,
      top: point.y - labelLineHalf,
    }
  }

  const rings = ringPortions.map(readRing)
  const spokes = scores.map(readSpoke)
  const labels = scores.map(placeScoreLabel)
  const scorePoints = shownPortions.map(
    function readScorePoint(portion, index) {
      return readScorePlace(index, portion)
    },
  )
  const scoreOutline = joinRadarPoints(scorePoints)

  function showSpoke(spoke: RadarSpokeDrawn) {
    return (
      <Line
        key={spoke.label}
        stroke={design.border}
        strokeWidth={gridStroke}
        x1={shape.center}
        x2={spoke.x}
        y1={shape.center}
        y2={spoke.y}
      />
    )
  }

  function showScoreLabel(placed: RadarLabelPlaced) {
    const place = {
      left: placed.left,
      top: placed.top - cropTop,
      width: shape.labelBoxWidth,
    }

    return (
      <Text key={placed.label} numberOfLines={1} style={[styles.label, place]}>
        {placed.label}
      </Text>
    )
  }

  return (
    <View>
      <Svg
        height={height}
        viewBox={`0 ${cropTop} ${side} ${height}`}
        width={side}
      >
        {rings.map(function showRing(ring) {
          return (
            <Polygon
              key={ring.portion}
              fill={design.transparent}
              points={ring.outline}
              stroke={design.border}
              strokeWidth={gridStroke}
            />
          )
        })}

        {spokes.map(showSpoke)}

        <Polygon
          fill={design.primary}
          fillOpacity={scoreFillOpacity}
          points={scoreOutline}
          stroke={design.primaryInk}
          strokeLinejoin="round"
          strokeWidth={scoreStroke}
        />
      </Svg>

      {labels.map(showScoreLabel)}
    </View>
  )
}

const widestSide = 312
const wideLabelBox = 72
const narrowLabelBox = 50
const narrowSide = 220
const labelLineHeight = 18
const wideLabelGap = 14
const narrowLabelGap = 6
const edgePad = 2

const labelLineHalf = labelLineHeight / 2

const gridStroke = 1
const scoreStroke = 2
const scoreFillOpacity = 0.16
const quarterReach = 0.25
const halfReach = 0.5
const threeQuarterReach = 0.75
const fullReach = 1

const ringPortions = [quarterReach, halfReach, threeQuarterReach, fullReach]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    chart: {
      width: '100%',
    },
    drawing: {
      width: '100%',
      flexGrow: 1,
    },
    room: {
      width: '100%',
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      height: labelLineHeight,
      lineHeight: labelLineHeight,
      position: 'absolute',
      textAlign: 'center',
    },
  })

  return styles
}

function readRadarShape(side: number): RadarShape {
  const center = side / 2
  let labelBoxWidth = wideLabelBox
  let labelGap = wideLabelGap

  // A narrow chart gives the labels less room, so the shape stays readable.
  if (side < narrowSide) {
    labelBoxWidth = narrowLabelBox
    labelGap = narrowLabelGap
  }

  const labelRadius = center - labelBoxWidth / 2 - edgePad
  const radius = labelRadius - labelGap - labelLineHalf

  return { radius, labelRadius, center, labelBoxWidth }
}

// The shape rarely reaches the top and bottom of its square, so the box is cut
// down to what is drawn.
function readRadarCrop(side: number, count: number) {
  const shape = readRadarShape(side)
  const spokes = Array.from(Array.from({ length: count }).keys())

  const labelTops = spokes.map(function readLabelTop(index) {
    const point = readRadarPoint({
      center: shape.center,
      radius: shape.labelRadius,
      index,
      count,
      portion: fullReach,
    })

    return point.y - labelLineHalf
  })

  const cropTop = Math.min(...labelTops, shape.center - shape.radius)
  const cropBottom = Math.max(...labelTops) + labelLineHeight

  return { cropTop, height: cropBottom - cropTop }
}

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

// A width from the user replaces the cap, so the frame is the box they see.
export function readBoxSpan(
  callerLook: ViewStyle | null | undefined,
  widest: number,
) {
  if (callerLook?.width != null) {
    return null
  }

  return { maxWidth: widest }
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

prepareStyles(createStyles)
