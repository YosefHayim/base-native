import { useState } from 'react'
import {
  I18nManager,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign } from './design-provider'
import { useDirection } from './direction'
import { Entrance, type EntrancePreset } from './entrance'
import type { SomeWords } from './language'
import { RatingInput } from './rating-stars-input'
import {
  keepRatingInRange,
  type RatingStep,
  readStarFill,
  STAR_INDEXES,
} from './rating-stars-rules'
import { RatingStar } from './rating-stars-star'
import { useWords } from './use-words'

export type RatingSize = 'sm' | 'md' | 'lg' | 'xl'

interface RatingStarsWords {
  rating: string
  starsGiven: (rating: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    ratingStars: RatingStarsWords
  }
}

interface RatingStarsProps {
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

export function RatingStars({
  value,
  defaultValue = 0,
  onValueChange,
  step = 1,
  label,
  words: ownWords,
  disabled = false,
  color,
  size = 'md',
  style,
  entrance,
}: RatingStarsProps) {
  const words = useWords('ratingStars', englishWords, {
    ...ownWords,
    rating: label ?? ownWords?.rating,
  })
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const [storedRating, setStoredRating] = useState(defaultValue)

  const rating = value ?? storedRating
  const side = readRatingSide(size)
  const ink = color ?? design.foreground

  function rate(nextRating: number) {
    setStoredRating(nextRating)
    onValueChange?.(nextRating)
  }

  if (onValueChange != null) {
    return (
      <Entrance preset={entrance} style={style}>
        <RatingInput
          color={ink}
          describeValue={words.starsGiven}
          disabled={disabled}
          isRightToLeft={isRightToLeft}
          label={words.rating}
          rating={keepRatingInRange(rating)}
          starGap={side * INPUT_GAP_SHARE}
          starSide={side}
          step={step}
          onRate={rate}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View style={looks.row}>
        {STAR_INDEXES.map(function showStar(starIndex) {
          return (
            <RatingStar
              color={ink}
              fill={readStarFill(rating, starIndex)}
              isRightToLeft={isRightToLeft}
              key={starIndex}
              side={side}
            />
          )
        })}
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 2,
  },
})

// Fingers need more room between the stars than eyes do.
const INPUT_GAP_SHARE = 0.25

function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const englishWords = {
  // Only heard, with a screen reader.
  rating: 'Rating',
  starsGiven(rating: number) {
    return `${rating} of 5 stars`
  },
}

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
