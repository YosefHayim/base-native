// How rating stars work. How they look is in rating-stars.tsx.
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../../design/language'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { RatingInput } from './input'
import {
  keepRatingInRange,
  type RatingStep,
  readStarFill,
  STAR_INDEXES,
} from './rules'
import { RatingStar } from './star'
import { englishRatingStarsWords, type RatingStarsWords } from './words'

export type RatingSize = 'sm' | 'md' | 'lg' | 'xl'

export interface RatingStarsProps {
  value?: number
  defaultValue?: number
  // With this the stars become an input.
  onValueChange?: (rating: number) => void
  step?: RatingStep
  label?: string
  words?: SomeWords<RatingStarsWords>
  disabled?: boolean
  color?: string | undefined
  size?: RatingSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface RatingStarsBoxProps extends Omit<RatingStarsProps, 'size'> {
  color: string
  edgeColor: string
  starSide: number
  inputGap: number
  rowStyle: StyleProp<ViewStyle>
  inputStyle: StyleProp<ViewStyle>
}

export function RatingStarsBox({
  value,
  defaultValue = 0,
  onValueChange,
  step = 1,
  label,
  words: passedWords,
  disabled = false,
  color,
  edgeColor,
  style,
  entrance,
  starSide,
  inputGap,
  rowStyle,
  inputStyle,
}: RatingStarsBoxProps) {
  const words = useWords('ratingStars', englishRatingStarsWords, {
    ...passedWords,
    rating: label ?? passedWords?.rating,
  })
  const isRightToLeft = useRightToLeft()
  const [rating, rate] = useOwnValue(value, defaultValue, onValueChange)

  if (onValueChange != null) {
    return (
      <Entrance preset={entrance} style={style}>
        <RatingInput
          color={color}
          describeValue={words.starsGiven}
          disabled={disabled}
          edgeColor={edgeColor}
          isRightToLeft={isRightToLeft}
          label={words.rating}
          rating={keepRatingInRange(rating)}
          starGap={inputGap}
          starSide={starSide}
          step={step}
          style={inputStyle}
          onRate={rate}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View style={[styles.row, rowStyle]}>
        {STAR_INDEXES.map(function showStar(starIndex) {
          return (
            <RatingStar
              color={color}
              edgeColor={edgeColor}
              fill={readStarFill(rating, starIndex)}
              isRightToLeft={isRightToLeft}
              key={starIndex}
              side={starSide}
            />
          )
        })}
      </View>
    </Entrance>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
})
