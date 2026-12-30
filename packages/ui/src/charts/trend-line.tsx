import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { type GlideChange, mixNumbers, useGlide } from '../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { type PlotSize, readAmountY } from './chart-scale'
import { ChartShape } from './chart-shape'
import { readShares } from './metric-drawing'
import {
  type GoodDirection,
  pickTrendTone,
  readTrend,
  type TrendDirection,
  type TrendTone,
  writeTrendShare,
} from './trend-line-rules'

interface TrendLineWords {
  up: (change: string) => string
  down: (change: string) => string
  unchanged: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    trendLine: TrendLineWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  up(change: string) {
    return `up ${change}`
  },
  down(change: string) {
    return `down ${change}`
  },
  unchanged: 'unchanged',
}

export type TrendLineSize = 'sm' | 'md' | 'lg'

interface TrendLineProps {
  amounts: readonly number[]
  label: string
  // Replaces the percentage, such as "3 more". The arrow stays.
  change?: string
  showChange?: boolean
  goodDirection?: GoodDirection
  size?: TrendLineSize
  words?: SomeWords<TrendLineWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LastPointProps {
  // 0 is the bottom of the drawing, 1 the top.
  height: number
  size: PlotSize
}

interface PointMoment {
  height: number
  // It appears once the line has arrived.
  strength: number
}

interface DirectionMarkProps {
  direction: TrendDirection
  color: string
}

export function TrendLine({
  amounts,
  label,
  change,
  showChange = true,
  goodDirection = 'up',
  size = 'md',
  words: passedWords,
  style,
  entrance,
}: TrendLineProps) {
  const styles = useStyles(createStyles)
  const words = useWords('trendLine', englishWords, passedWords)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const plot = PLOTS[size]
  const trend = readTrend(amounts)
  const tone = pickTrendTone(trend.direction, goodDirection)
  const changeWords = change ?? writeTrendShare(trend.share)
  const shares = readShares(amounts, 'line')
  const firstShare = shares.at(0)
  const lastShare = shares.at(-1)

  function writeDirection() {
    switch (trend.direction) {
      case 'up':
        return words.up(changeWords)

      case 'down':
        return words.down(changeWords)

      case 'flat':
        return words.unchanged
    }
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View
        accessibilityLabel={`${label}, ${writeDirection()}`}
        accessible={true}
        role="img"
        style={styles.row}
      >
        <View
          style={[
            { width: plot.width, height: plot.height },
            isRightToLeft && styles.mirrored,
          ]}
        >
          {firstShare != null && <StartLevel height={firstShare} size={plot} />}

          <ChartShape
            amounts={[shares]}
            drawsIn={true}
            isSmall={true}
            size={plot}
            type="line"
          />

          {lastShare != null && <LastPoint height={lastShare} size={plot} />}
        </View>

        {showChange && (
          <View style={styles.change}>
            <DirectionMark
              color={pickToneColor(tone, design)}
              direction={trend.direction}
            />

            <Text
              numberOfLines={1}
              style={[
                styles.changeWords,
                size == 'sm' && styles.smallWords,
                { color: pickToneColor(tone, design) },
              ]}
            >
              {changeWords}
            </Text>
          </View>
        )}
      </View>
    </Entrance>
  )
}

// Where the line began, so up and down can be seen in the drawing itself.
function StartLevel({ height, size }: LastPointProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const level = useGlide({ start: height, target: height, mix: mixNumbers })
  const y = readAmountY(level, size)

  return (
    <View aria-hidden={true} style={styles.startLevel}>
      <Svg height={size.height} width={size.width}>
        <Line
          stroke={design.mutedForeground}
          strokeDasharray="1 3"
          strokeLinecap="round"
          strokeOpacity={0.7}
          strokeWidth={1}
          x1={size.pad}
          x2={size.width - size.pad}
          y1={y}
          y2={y}
        />
      </Svg>
    </View>
  )
}

function LastPoint({ height, size }: LastPointProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [knownHeight, setKnownHeight] = useState(height)
  const [changeCount, setChangeCount] = useState(0)
  const ring = useAnimatedValue(1)

  const point = useGlide({
    start: { height, strength: 0 },
    target: { height, strength: 1 },
    mix: mixPoints,
  })

  if (knownHeight != height) {
    setKnownHeight(height)
    setChangeCount(changeCount + 1)
  }

  useEffect(
    function answerNewAmount() {
      if (changeCount == 0 || isMotionReduced) {
        return
      }

      ring.setValue(0)

      const spreading = Animated.timing(ring, {
        toValue: 1,
        duration: RING_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      spreading.start()

      return function stopSpreading() {
        spreading.stop()
      }
    },
    [changeCount, isMotionReduced, ring, timeScale],
  )

  const scale = ring.interpolate({ inputRange: [0, 1], outputRange: [1, 3] })
  const opacity = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0],
  })

  const place = {
    top: readAmountY(point.height, size) - POINT_SIDE / 2,
    left: size.width - size.pad - POINT_SIDE / 2,
    opacity: point.strength,
  }

  return (
    <View aria-hidden={true} style={[styles.point, place]}>
      <Animated.View
        style={[styles.dot, styles.ring, { opacity, transform: [{ scale }] }]}
      />
      <View style={styles.dot} />
    </View>
  )
}

function mixPoints({ from, to, share }: GlideChange<PointMoment>): PointMoment {
  const arrival = Math.max(0, share - POINT_ARRIVES_AT) / (1 - POINT_ARRIVES_AT)

  return {
    height: mixNumbers({ from: from.height, to: to.height, share }),
    strength: Math.max(from.strength, arrival),
  }
}

function DirectionMark({ direction, color }: DirectionMarkProps) {
  return (
    <Svg fill="none" height={MARK_SIDE} viewBox="0 0 10 10" width={MARK_SIDE}>
      <Path
        d={DIRECTION_PATHS[direction]}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

const DIRECTION_PATHS: Readonly<Record<TrendDirection, string>> = {
  up: 'M5 8.5V1.5M2 4.5L5 1.5L8 4.5',
  down: 'M5 1.5V8.5M2 5.5L5 8.5L8 5.5',
  flat: 'M1.5 5H8.5',
}

const PLOTS: Readonly<Record<TrendLineSize, PlotSize>> = {
  sm: { width: 48, height: 18, pad: 3, peak: 1 },
  md: { width: 72, height: 28, pad: 4, peak: 1 },
  lg: { width: 132, height: 48, pad: 4, peak: 1 },
}

const POINT_SIDE = 6
const POINT_ARRIVES_AT = 0.8
const RING_MILLISECONDS = 700
const MARK_SIDE = 10

function pickToneColor(tone: TrendTone, design: Design): string {
  switch (tone) {
    case 'good':
      return design.foreground

    case 'bad':
      return design.destructive

    case 'neutral':
      return design.mutedForeground
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    startLevel: {
      position: 'absolute',
      top: 0,
      left: 0,
    },
    point: {
      position: 'absolute',
      width: POINT_SIDE,
      height: POINT_SIDE,
    },
    dot: {
      width: POINT_SIDE,
      height: POINT_SIDE,
      borderRadius: POINT_SIDE / 2,
      backgroundColor: design.primaryInk,
    },
    ring: {
      position: 'absolute',
    },
    change: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    changeWords: {
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    smallWords: {
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
