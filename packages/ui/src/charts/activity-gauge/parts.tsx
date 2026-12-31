// How an activity gauge works. How it looks is in activity-gauge.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { listZeros, mixAmounts, useGlide } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { fitValueSize } from '../gauge/dial'
import {
  type ActivityGaugeRing,
  readInnerWidth,
  readNameScale,
  readPortion,
  readRingRadius,
  writeAmount,
  writeRingDash,
  writeSpokenGauge,
} from './rules'

export type ActivityGaugeSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ActivityGaugeProps {
  rings: readonly ActivityGaugeRing[]
  size?: ActivityGaugeSize
  style?: StyleProp<ViewStyle>
  description: string
  title: string
  numberEffect?: NumberEffect
  entrance?: EntrancePreset
}

export interface ActivityGaugeMeasures {
  usualSide: number
  stroke: number
  usualPitch: number
  nameSize: number
}

interface ActivityGaugeRootProps extends ActivityGaugeProps {
  measures: ActivityGaugeMeasures
  // The space between a ring and its name.
  nameGap: number
  // How much of the inside of the smallest ring the title may take, 0 to 1.
  wordsShare: number
  boxStyle: StyleProp<ViewStyle>
  gaugeStyle: StyleProp<ViewStyle>
  widthLineStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ActivityGaugeDrawingProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ActivityGaugeDrawing extends ActivityGaugeMeasures {
  rings: readonly ActivityGaugeRing[]
  title: string
  description: string
  numberEffect: NumberEffect | undefined
  side: number
  pitch: number
  nameScale: number
  nameGap: number
  wordsWidth: number
}

interface ActivityGaugeRingsProps {
  trackColor: string
  ringColor: string
  style: StyleProp<ViewStyle>
  mirroredStyle: StyleProp<ViewStyle>
}

interface ActivityGaugeWordsProps {
  titleSize: number
  style: StyleProp<ViewStyle>
  titleStyle: StyleProp<TextStyle>
  descriptionStyle: StyleProp<TextStyle>
}

interface ActivityGaugeNamesProps {
  rowStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  amountStyle: StyleProp<TextStyle>
}

interface RingLineProps {
  color: string
  portion: number
  radius: number
  side: number
  stroke: number
}

const SharedGauge = createContext<ActivityGaugeDrawing | null>(null)

function useActivityGauge() {
  const gauge = useContext(SharedGauge)

  if (gauge == null) {
    throw new Error('A part of a gauge belongs inside ActivityGaugeRoot.')
  }

  return gauge
}

export function ActivityGaugeRoot({
  rings,
  title,
  description,
  numberEffect,
  entrance,
  measures,
  nameGap,
  wordsShare,
  boxStyle,
  gaugeStyle,
  widthLineStyle,
  children,
}: ActivityGaugeRootProps) {
  const { fontScale } = useWindowDimensions()
  const { usualSide, stroke, usualPitch } = measures
  const [side, setSide] = useState(usualSide)
  const usualSpace = {
    side,
    stroke,
    pitch: usualPitch,
    ringCount: rings.length,
  }
  const nameScale = readNameScale(fontScale, usualSpace)
  const pitch = usualPitch * nameScale
  const space = { ...usualSpace, pitch }
  const wordsWidth = readInnerWidth(space) * wordsShare
  const spaceAboveRings = (pitch - stroke) / 2

  // The line is as wide as the gauge wants to be, and shorter in a narrow place.
  function fitIntoPlace(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  const drawing = {
    ...measures,
    rings,
    title,
    description,
    numberEffect,
    side,
    pitch,
    nameScale,
    nameGap,
    wordsWidth,
  }

  return (
    <Entrance preset={entrance} style={boxStyle}>
      <View
        accessible={true}
        aria-label={writeSpokenGauge({ title, description, rings })}
        role="img"
        style={[gaugeStyle, { minHeight: spaceAboveRings + side }]}
      >
        <View
          style={[widthLineStyle, { width: usualSide }]}
          onLayout={fitIntoPlace}
        />

        <SharedGauge value={drawing}>{children}</SharedGauge>
      </View>
    </Entrance>
  )
}

// The square of the rings, over the names that stand beside it.
export function ActivityGaugeDrawing({
  style,
  children,
}: ActivityGaugeDrawingProps) {
  const { side, stroke, pitch } = useActivityGauge()
  const spaceAboveRings = (pitch - stroke) / 2

  return (
    <View style={[style, { top: spaceAboveRings, width: side, height: side }]}>
      {children}
    </View>
  )
}

export function ActivityGaugeNames({
  rowStyle,
  labelStyle,
  amountStyle,
}: ActivityGaugeNamesProps) {
  const gauge = useActivityGauge()
  const { rings, side, stroke, nameGap, pitch, nameScale } = gauge
  const sizeLook = { fontSize: gauge.nameSize, lineHeight: gauge.usualPitch }

  return (
    <View style={{ marginEnd: side / 2 + stroke / 2 + nameGap }}>
      {rings.map(function showName(ring) {
        return (
          <View key={ring.label} style={[rowStyle, { height: pitch }]}>
            <Text
              maxFontSizeMultiplier={nameScale}
              numberOfLines={1}
              style={[labelStyle, sizeLook]}
            >
              {ring.label}
            </Text>
            <Text
              maxFontSizeMultiplier={nameScale}
              style={[amountStyle, sizeLook]}
            >
              {writeAmount(ring)}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

export function ActivityGaugeRings({
  trackColor,
  ringColor,
  style,
  mirroredStyle,
}: ActivityGaugeRingsProps) {
  const { rings, side, stroke, pitch } = useActivityGauge()
  const isRightToLeft = useRightToLeft()
  const portions = rings.map(readPortion)
  const shownPortions = useGlide({
    start: listZeros(portions),
    target: portions,
    mix: mixAmounts,
  })

  return (
    <View aria-hidden={true} style={[style, isRightToLeft && mirroredStyle]}>
      <Svg height="100%" viewBox={`0 0 ${side} ${side}`} width="100%">
        {rings.map(function drawRing({ label }, place) {
          const portion = shownPortions[place] ?? 0
          const radius = readRingRadius(place, {
            side,
            stroke,
            pitch,
            ringCount: rings.length,
          })

          if (radius == 0) {
            return null
          }

          return [
            <RingLine
              key={`way ${label}`}
              color={trackColor}
              portion={1}
              radius={radius}
              side={side}
              stroke={stroke}
            />,
            portion > 0 && (
              <RingLine
                key={label}
                color={ringColor}
                portion={portion}
                radius={radius}
                side={side}
                stroke={stroke}
              />
            ),
          ]
        })}
      </Svg>
    </View>
  )
}

// From the top with the clock. An SVG circle starts on its right.
function RingLine({ color, portion, radius, side, stroke }: RingLineProps) {
  const middle = side / 2

  return (
    <Circle
      cx={middle}
      cy={middle}
      fill="none"
      r={radius}
      stroke={color}
      strokeDasharray={writeRingDash(radius, portion)}
      strokeLinecap="round"
      strokeWidth={stroke}
      transform={`rotate(-90 ${middle} ${middle})`}
    />
  )
}

// The title and the description in the middle of the rings.
export function ActivityGaugeWords({
  titleSize,
  style,
  titleStyle,
  descriptionStyle,
}: ActivityGaugeWordsProps) {
  const { title, description, numberEffect, wordsWidth } = useActivityGauge()
  const { fontScale } = useWindowDimensions()
  const fontSize = fitValueSize({
    words: title,
    fontSize: titleSize,
    width: wordsWidth / Math.max(fontScale, 1),
  })

  return (
    <View style={[style, { width: wordsWidth }]}>
      <MovingNumber effect={numberEffect} style={[titleStyle, { fontSize }]}>
        {title}
      </MovingNumber>
      <Text style={descriptionStyle}>{description}</Text>
    </View>
  )
}
