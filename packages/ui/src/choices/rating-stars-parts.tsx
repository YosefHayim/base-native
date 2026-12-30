// How rating stars work. How they look is in rating-stars.tsx.
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { RatingInput } from './rating-stars-input'
import {
  keepRatingInRange,
  type RatingStep,
  readStarFill,
  STAR_INDEXES,
} from './rating-stars-rules'
import { RatingStar } from './rating-stars-star'

export type RatingSize = 'sm' | 'md' | 'lg' | 'xl'

interface RatingStarsWords {
  rating: string
  starsGiven: (rating: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    ratingStars: RatingStarsWords
  }
}

export interface RatingStarsProps {
  value?: number
  defaultValue?: number
  // With this the stars become an input.
  onValueChange?: (rating: number) => void
  step?: RatingStep
  label?: string
  words?: SomeWords<RatingStarsWords>
  disabled?: boolean
  color?: string
  size?: RatingSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface RatingStarsBoxProps extends Omit<RatingStarsProps, 'size'> {
  color: string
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
  style,
  entrance,
  starSide,
  inputGap,
  rowStyle,
  inputStyle,
}: RatingStarsBoxProps) {
  const words = useWords('ratingStars', englishWords, {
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

const englishWords = {
  // Only heard, with a screen reader.
  rating: 'Rating',
  starsGiven(rating: number) {
    return `${rating} of 5 stars`
  },
}
