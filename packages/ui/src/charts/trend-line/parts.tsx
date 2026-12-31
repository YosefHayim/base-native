// How a trend line works. How it looks is in trend-line.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line, Path } from 'react-native-svg'

import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { type GlideChange, mixNumbers, useGlide } from '../../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { type PlotSize, readAmountY } from '../chart/scale'
import { ChartShape } from '../chart/shape'
import { readShares } from '../metric/drawing'
import {
  type GoodDirection,
  pickTrendTone,
  readTrend,
  type TrendDirection,
  type TrendTone,
  writeTrendShare,
} from './rules'
import { englishWords, type TrendLineWords } from './words'

export type TrendLineSize = 'sm' | 'md' | 'lg'

export interface TrendLineProps {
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

interface TrendLineRootProps extends TrendLineProps {
  plot: PlotSize
  toneColors: Readonly<Record<TrendTone, string>>
  boxStyle: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  mirroredStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface TrendDrawing {
  plot: PlotSize
  // The height of every amount, 0 at the bottom of the drawing and 1 at the top.
  shares: readonly number[]
  direction: TrendDirection
  toneColor: string
  changeWords: string
  isShowingChange: boolean
  mirroredStyle: StyleProp<ViewStyle> | false
}

interface TrendPlotProps {
  startColor: string
  startStyle: StyleProp<ViewStyle>
  pointSide: number
  pointStyle: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  ringStyle: StyleProp<ViewStyle>
}

interface TrendChangeProps {
  style: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
  markSide: number
}

interface StartLevelProps {
  height: number
  size: PlotSize
  color: string
  style: StyleProp<ViewStyle>
}

interface LastPointProps {
  // 0 is the bottom of the drawing, 1 the top.
  height: number
  size: PlotSize
  pointSide: number
  pointStyle: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  ringStyle: StyleProp<ViewStyle>
}

interface PointMoment {
  height: number
  // It appears once the line has arrived.
  strength: number
}

const DIRECTION_PATHS: Readonly<Record<TrendDirection, string>> = {
  up: 'M5 8.5V1.5M2 4.5L5 1.5L8 4.5',
  down: 'M5 1.5V8.5M2 5.5L5 8.5L8 5.5',
  flat: 'M1.5 5H8.5',
}

const POINT_ARRIVES_AT = 0.8
const RING_MILLISECONDS = 700

const SharedTrend = createContext<TrendDrawing | null>(null)

function useTrend() {
  const trend = useContext(SharedTrend)

  if (trend == null) {
    throw new Error('A part of a trend line belongs inside TrendLineRoot.')
  }

  return trend
}

export function TrendLineRoot({
  amounts,
  label,
  change,
  showChange = true,
  goodDirection = 'up',
  words: passedWords,
  entrance,
  plot,
  toneColors,
  boxStyle,
  rowStyle,
  mirroredStyle,
  children,
}: TrendLineRootProps) {
  const words = useWords('trendLine', englishWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const trend = readTrend(amounts)
  const tone = pickTrendTone(trend.direction, goodDirection)
  const changeWords = change ?? writeTrendShare(trend.share)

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

  const drawing = {
    plot,
    shares: readShares(amounts, 'line'),
    direction: trend.direction,
    toneColor: toneColors[tone],
    changeWords,
    isShowingChange: showChange,
    mirroredStyle: isRightToLeft && mirroredStyle,
  }

  return (
    <Entrance preset={entrance} style={boxStyle}>
      <View
        accessibilityLabel={`${label}, ${writeDirection()}`}
        accessible={true}
        role="img"
        style={rowStyle}
      >
        <SharedTrend value={drawing}>{children}</SharedTrend>
      </View>
    </Entrance>
  )
}

export function TrendLinePlot({
  startColor,
  startStyle,
  ...pointLook
}: TrendPlotProps) {
  const { plot, shares, mirroredStyle } = useTrend()
  const firstShare = shares.find(function isKnown(share) {
    return Number.isFinite(share)
  })
  const lastShare = shares.at(-1)

  return (
    <View style={[{ width: plot.width, height: plot.height }, mirroredStyle]}>
      {firstShare != null && (
        <StartLevel
          color={startColor}
          height={firstShare}
          size={plot}
          style={startStyle}
        />
      )}

      <ChartShape
        amounts={[shares]}
        drawsIn={true}
        isSmall={true}
        size={plot}
        type="line"
      />

      {lastShare != null && Number.isFinite(lastShare) && (
        <LastPoint {...pointLook} height={lastShare} size={plot} />
      )}
    </View>
  )
}

// The arrow and the words beside the drawing.
export function TrendLineChange({
  style,
  wordsStyle,
  markSide,
}: TrendChangeProps) {
  const { isShowingChange, direction, toneColor, changeWords } = useTrend()

  if (isShowingChange == false) {
    return null
  }

  return (
    <View style={style}>
      <Svg fill="none" height={markSide} viewBox="0 0 10 10" width={markSide}>
        <Path
          d={DIRECTION_PATHS[direction]}
          stroke={toneColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
        />
      </Svg>

      <Text numberOfLines={1} style={[wordsStyle, { color: toneColor }]}>
        {changeWords}
      </Text>
    </View>
  )
}

// Where the line began, so up and down can be seen in the drawing itself.
function StartLevel({ height, size, color, style }: StartLevelProps) {
  const level = useGlide({ start: height, target: height, mix: mixNumbers })
  const y = readAmountY(level, size)

  return (
    <View aria-hidden={true} style={style}>
      <Svg height={size.height} width={size.width}>
        <Line
          stroke={color}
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

function LastPoint({
  height,
  size,
  pointSide,
  pointStyle,
  dotStyle,
  ringStyle,
}: LastPointProps) {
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
    top: readAmountY(point.height, size) - pointSide / 2,
    left: size.width - size.pad - pointSide / 2,
    opacity: point.strength,
  }

  return (
    <View aria-hidden={true} style={[pointStyle, place]}>
      <Animated.View
        style={[dotStyle, ringStyle, { opacity, transform: [{ scale }] }]}
      />
      <View style={dotStyle} />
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
