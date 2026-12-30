import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { listZeros, mixAmounts, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import {
  type ActivityGaugeRing,
  readInnerWidth,
  readNameScale,
  readPortion,
  readRingRadius,
  writeAmount,
  writeRingDash,
  writeSpokenGauge,
} from './activity-gauge-rules'
import { fitValueSize } from './gauge-dial'

export type { ActivityGaugeRing }

export type ActivityGaugeSize = 'xs' | 'sm' | 'md' | 'lg'

interface ActivityGaugeProps {
  rings: readonly ActivityGaugeRing[]
  size?: ActivityGaugeSize
  style?: StyleProp<ViewStyle>
  description: string
  title: string
  numberEffect?: NumberEffect
  entrance?: EntrancePreset
}

// Every ring starts beside its own name, so nobody has to match colors.
export function ActivityGauge({
  rings,
  size = 'md',
  style,
  description,
  title,
  numberEffect,
  entrance,
}: ActivityGaugeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { fontScale } = useWindowDimensions()
  const { usualSide, stroke, usualPitch, nameSize } = GAUGE_SIZES[size]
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
  const wordsWidth = readInnerWidth(space) * WORDS_SHARE_OF_INNER_WIDTH
  const spaceAboveRings = (pitch - stroke) / 2

  // The line is as wide as the gauge wants to be, and shorter in a narrow place.
  function fitIntoPlace(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  return (
    <Entrance preset={entrance} style={[styles.place, style]}>
      <View
        accessible={true}
        aria-label={writeSpokenGauge({ title, description, rings })}
        role="img"
        style={[styles.gauge, { minHeight: spaceAboveRings + side }]}
      >
        <View
          style={[styles.widthLine, { width: usualSide }]}
          onLayout={fitIntoPlace}
        />

        <View
          style={[
            styles.drawing,
            { top: spaceAboveRings, width: side, height: side },
          ]}
        >
          <Rings pitch={pitch} rings={rings} side={side} stroke={stroke} />

          <View style={[styles.words, { width: wordsWidth }]}>
            <MovingNumber
              effect={numberEffect}
              style={[
                styles.title,
                {
                  fontSize: fitValueSize({
                    words: title,
                    fontSize: readTitleSize(size, design),
                    width: wordsWidth / Math.max(fontScale, 1),
                  }),
                },
              ]}
            >
              {title}
            </MovingNumber>
            <Text style={styles.description}>{description}</Text>
          </View>
        </View>

        <View style={{ marginEnd: side / 2 + stroke / 2 + NAME_GAP }}>
          {rings.map(function showName(ring) {
            return (
              <View key={ring.label} style={[styles.name, { height: pitch }]}>
                <Text
                  maxFontSizeMultiplier={nameScale}
                  numberOfLines={1}
                  style={[
                    styles.label,
                    { fontSize: nameSize, lineHeight: usualPitch },
                  ]}
                >
                  {ring.label}
                </Text>
                <Text
                  maxFontSizeMultiplier={nameScale}
                  style={[
                    styles.amount,
                    { fontSize: nameSize, lineHeight: usualPitch },
                  ]}
                >
                  {writeAmount(ring)}
                </Text>
              </View>
            )
          })}
        </View>
      </View>
    </Entrance>
  )
}

interface RingsProps {
  rings: readonly ActivityGaugeRing[]
  side: number
  stroke: number
  pitch: number
}

function Rings({ rings, side, stroke, pitch }: RingsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const portions = rings.map(readPortion)
  const shownPortions = useGlide({
    start: listZeros(portions),
    target: portions,
    mix: mixAmounts,
  })

  return (
    <View
      aria-hidden={true}
      style={[styles.rings, isRightToLeft && styles.mirrored]}
    >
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
              color={design.border}
              portion={1}
              radius={radius}
              side={side}
              stroke={stroke}
            />,
            portion > 0 && (
              <RingLine
                key={label}
                color={design.chosenControl}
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

interface RingLineProps {
  color: string
  portion: number
  radius: number
  side: number
  stroke: number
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

const GAUGE_SIZES = {
  xs: { usualSide: 220, stroke: 8, usualPitch: 16, nameSize: 12 },
  sm: { usualSide: 260, stroke: 9, usualPitch: 18, nameSize: 13 },
  md: { usualSide: 300, stroke: 10, usualPitch: 20, nameSize: 14 },
  lg: { usualSide: 340, stroke: 12, usualPitch: 22, nameSize: 14 },
}

const NAME_GAP = 6
const WORDS_SHARE_OF_INNER_WIDTH = 0.8

function readTitleSize(size: ActivityGaugeSize, design: Design): number {
  if (size == 'xs' || size == 'sm') {
    return design.titleSize
  }

  return design.pageTitleSize
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      maxWidth: '100%',
    },
    widthLine: {
      maxWidth: '100%',
      height: 0,
    },
    // Wider than its rings when a name is long, and never wider than its place.
    gauge: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    // It fits a narrow place before that place has been measured.
    drawing: {
      position: 'absolute',
      end: 0,
      maxWidth: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    rings: {
      width: '100%',
      height: '100%',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    words: {
      position: 'absolute',
      alignItems: 'center',
    },
    title: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    name: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.captionGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontWeight: '500',
    },
    amount: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
