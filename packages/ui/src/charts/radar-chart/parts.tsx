// How a radar chart works. How it looks is in radar-chart.tsx.
import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line, Polygon } from 'react-native-svg'

import {
  CHANGE_MILLISECONDS,
  listZeros,
  mixAmounts,
  useGlide,
} from '../../hooks/use-glide'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { writeKnownAmount } from '../chart/amounts'

export interface RadarScore {
  label: string
  portion: number
}

export interface RadarChartProps {
  scores: readonly RadarScore[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The measures and colors of the drawing.
export interface RadarLook {
  widestSide: number
  // A chart narrower than this gets the narrow labels.
  narrowSide: number
  wideLabelBox: number
  narrowLabelBox: number
  wideLabelGap: number
  narrowLabelGap: number
  labelLineHeight: number
  // How far out each ring of the grid lies, from 0 to 1.
  ringPortions: readonly number[]
  gridColor: string
  gridWidth: number
  gridFill: string
  scoreFill: string
  scoreFillOpacity: number
  scoreStroke: string
  scoreStrokeWidth: number
}

interface RadarChartRootProps extends RadarChartProps {
  look: RadarLook
  boxStyle: StyleProp<ViewStyle>
  drawingStyle: StyleProp<ViewStyle>
  roomStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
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
  look: RadarLook
  labelStyle: StyleProp<TextStyle>
}

interface RadarCropRequest {
  side: number
  count: number
  look: RadarLook
}

const EDGE_PAD = 2
const FULL_REACH = 1

export function RadarChartRoot({
  scores,
  entrance,
  look,
  boxStyle,
  drawingStyle,
  roomStyle,
  labelStyle,
}: RadarChartRootProps) {
  const [side, setSide] = useState(0)
  const { fontScale } = useWindowDimensions()
  // The letters grow with the text size of the phone, so their line does too.
  const grownLook = {
    ...look,
    labelLineHeight: look.labelLineHeight * fontScale,
  }

  function measureSide(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  if (scores.length == 0) {
    return (
      <Entrance preset={entrance} style={boxStyle}>
        <View style={drawingStyle} />
      </Entrance>
    )
  }

  const labels = scores.map(function readLabel(score) {
    return score.label
  })

  // Nothing is drawn at a guessed size, but the room is there from the start.
  const { widestSide } = look
  const { height } = readRadarCrop({
    side: widestSide,
    count: scores.length,
    look: grownLook,
  })
  const room = { maxWidth: widestSide, aspectRatio: widestSide / height }

  return (
    <Entrance preset={entrance} style={boxStyle}>
      <View
        accessibilityLabel={readChartLabel(scores)}
        accessible={true}
        style={drawingStyle}
      >
        <View onLayout={measureSide} style={[roomStyle, room]}>
          {side > 0 && (
            <CrossFade
              milliseconds={CHANGE_MILLISECONDS}
              name={labels.join(', ')}
            >
              <RadarDrawing
                labelStyle={labelStyle}
                look={grownLook}
                scores={scores}
                side={side}
              />
            </CrossFade>
          )}
        </View>
      </View>
    </Entrance>
  )
}

function RadarDrawing({ scores, side, look, labelStyle }: RadarDrawingProps) {
  const shape = readRadarShape(side, look)
  const scoreCount = scores.length
  const { cropTop, height } = readRadarCrop({ side, count: scoreCount, look })

  const portions = scores.map(readKnownPortion)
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

  const scorePoints = shownPortions.map(
    function readScorePoint(portion, index) {
      return readScorePlace(index, portion)
    },
  )

  return (
    <View>
      <Svg
        height={height}
        viewBox={`0 ${cropTop} ${side} ${height}`}
        width={side}
      >
        {look.ringPortions.map(function showRing(portion) {
          const corners = scores.map(function readRingCorner(_score, index) {
            return readScorePlace(index, portion)
          })

          return (
            <Polygon
              key={portion}
              fill={look.gridFill}
              points={joinRadarPoints(corners)}
              stroke={look.gridColor}
              strokeWidth={look.gridWidth}
            />
          )
        })}

        {scores.map(function showSpoke(_score, index) {
          const end = readScorePlace(index, FULL_REACH)
          const spokeName = `spoke-${index}`

          return (
            <Line
              key={spokeName}
              stroke={look.gridColor}
              strokeWidth={look.gridWidth}
              x1={shape.center}
              x2={end.x}
              y1={shape.center}
              y2={end.y}
            />
          )
        })}

        <Polygon
          fill={look.scoreFill}
          fillOpacity={look.scoreFillOpacity}
          points={joinRadarPoints(scorePoints)}
          stroke={look.scoreStroke}
          strokeLinejoin="round"
          strokeWidth={look.scoreStrokeWidth}
        />
      </Svg>

      {scores.map(function showScoreLabel(score, index) {
        const point = readRadarPoint({
          center: shape.center,
          radius: shape.labelRadius,
          index,
          count: scoreCount,
          portion: FULL_REACH,
        })
        const place = {
          left: point.x - shape.labelBoxWidth / 2,
          top: point.y - look.labelLineHeight / 2 - cropTop,
          width: shape.labelBoxWidth,
          height: look.labelLineHeight,
        }
        const labelName = `label-${index}`

        return (
          <Text key={labelName} numberOfLines={1} style={[labelStyle, place]}>
            {score.label}
          </Text>
        )
      })}
    </View>
  )
}

function readRadarShape(side: number, look: RadarLook): RadarShape {
  const center = side / 2
  let labelBoxWidth = look.wideLabelBox
  let labelGap = look.wideLabelGap

  // A narrow chart gives the labels less room, so the shape stays readable.
  if (side < look.narrowSide) {
    labelBoxWidth = look.narrowLabelBox
    labelGap = look.narrowLabelGap
  }

  const labelRadius = center - labelBoxWidth / 2 - EDGE_PAD
  const radius = labelRadius - labelGap - look.labelLineHeight / 2

  return { radius, labelRadius, center, labelBoxWidth }
}

// The shape rarely reaches the top and bottom of its square, so the box is cut
// down to what is drawn.
function readRadarCrop({ side, count, look }: RadarCropRequest) {
  const shape = readRadarShape(side, look)
  const spokes = Array.from(Array.from({ length: count }).keys())

  const labelTops = spokes.map(function readLabelTop(index) {
    const point = readRadarPoint({
      center: shape.center,
      radius: shape.labelRadius,
      index,
      count,
      portion: FULL_REACH,
    })

    return point.y - look.labelLineHeight / 2
  })

  const cropTop = Math.min(...labelTops, shape.center - shape.radius)
  const cropBottom = Math.max(...labelTops) + look.labelLineHeight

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
  return `${score.label} ${writeKnownAmount(score.portion, writePercent)}`
}

function writePercent(portion: number): string {
  return String(Math.round(portion * 100))
}

// The shape goes through every spoke, so an unknown score lies in the middle.
function readKnownPortion({ portion }: RadarScore): number {
  if (Number.isFinite(portion)) {
    return portion
  }

  return 0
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
