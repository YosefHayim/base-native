import { useId } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { useTheme } from './theme-provider'

export type RatingSize = 'sm' | 'md' | 'lg' | 'xl'

interface StarGlyphProps {
  color: string
  side: number
}

interface RatingStarProps {
  color: string
  fill: number
  side: number
  starIndex: number
}

interface RatingStarsProps {
  value: number
  color?: string
  size?: RatingSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function StarGlyph({ color, side }: StarGlyphProps) {
  return (
    <Svg height={side} viewBox={starViewBox} width={side}>
      <Path d={starPath} fill={color} />
    </Svg>
  )
}

function RatingStar({ color, fill, side, starIndex }: RatingStarProps) {
  const theme = useTheme()
  const rawClipId = useId()
  const isEmpty = fill == 0

  if (isEmpty) {
    return <StarGlyph color={theme.switchTrack} side={side} />
  }

  const isFull = fill == 1

  if (isFull) {
    return <StarGlyph color={color} side={side} />
  }

  const clipWidth = starViewBoxSide * fill
  const clipId = `${rawClipId}-${starIndex}`.replaceAll(':', '')

  return (
    <View style={{ width: side, height: side }}>
      <StarGlyph color={theme.switchTrack} side={side} />
      <View style={looks.partial}>
        <Svg height={side} viewBox={starViewBox} width={side}>
          <Defs>
            <ClipPath id={clipId}>
              <Rect height={starViewBoxSide} width={clipWidth} />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clipId})`}>
            <Path d={starPath} fill={color} />
          </G>
        </Svg>
      </View>
    </View>
  )
}

function showRatingStar(star: {
  color: string
  fill: number
  side: number
  starIndex: number
}) {
  return (
    <RatingStar
      key={star.starIndex}
      color={star.color}
      fill={star.fill}
      side={star.side}
      starIndex={star.starIndex}
    />
  )
}

export function RatingStars({
  color,
  size = 'md',
  value,
  style,
  entrance = 'rise',
}: RatingStarsProps) {
  const theme = useTheme()
  const side = readRatingSide(size)
  const ink = color ?? theme.foreground

  function pickStar(starIndex: number) {
    const fill = readStarFill(value, starIndex)

    return { color: ink, fill, side, starIndex }
  }

  const stars = starIndexes.map(pickStar)

  return (
    <Entrance preset={entrance} style={style}>
      <View style={looks.row}>{stars.map(showRatingStar)}</View>
    </Entrance>
  )
}

const starGap = 2

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: starGap,
  },
  partial: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
})

function readRatingSide(size: RatingSize): number {
  switch (size) {
    case 'sm':
      return 12

    case 'md':
      return 16

    case 'lg':
      return 20

    case 'xl':
      return 24
  }
}

function readClampedRating(value: number): number {
  const isBelowZero = value < 0

  if (isBelowZero) {
    return 0
  }

  const isAboveFive = value > 5

  if (isAboveFive) {
    return 5
  }

  return value
}

export function readStarFill(value: number, starIndex: number): number {
  const score = readClampedRating(value)
  const filledUntil = score - starIndex
  const isEmpty = filledUntil <= 0

  if (isEmpty) {
    return 0
  }

  const isFull = filledUntil >= 1

  if (isFull) {
    return 1
  }

  return filledUntil
}
const starViewBoxSide = 20
const starViewBox = `0 0 ${starViewBoxSide} ${starViewBoxSide}`

const starPath =
  'M10 1.2 12.2 7.1 18.6 7.5 13.6 11.5 15.2 17.8 10 14.4 4.8 17.8 6.4 11.5 1.4 7.5 7.8 7.1Z'

const starIndexes = [0, 1, 2, 3, 4]
