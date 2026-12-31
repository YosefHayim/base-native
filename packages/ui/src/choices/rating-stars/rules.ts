import { keepBetween } from '../../device/keep-between'

export type RatingStep = 0.5 | 1

interface RatingTouch {
  // From the left edge of the first star, in pixels.
  touchedX: number
  starSide: number
  starGap: number
  step: RatingStep
  isRightToLeft: boolean
}

interface RatingKey {
  key: string
  rating: number
  step: RatingStep
  isRightToLeft: boolean
}

export const STAR_INDEXES = [0, 1, 2, 3, 4]
const STAR_COUNT = STAR_INDEXES.length

// The rating under a finger. Sliding off before the first star means no stars.
export function readTouchedRating({
  touchedX,
  starSide,
  starGap,
  step,
  isRightToLeft,
}: RatingTouch): number {
  const starsWidth = starSide * STAR_COUNT + starGap * (STAR_COUNT - 1)
  let distance = touchedX

  if (isRightToLeft) {
    distance = starsWidth - touchedX
  }

  const starsBefore = Math.floor(distance / (starSide + starGap))
  const distanceInStar = distance - starsBefore * (starSide + starGap)
  const touchedShare = Math.min(distanceInStar / starSide, 1)

  if (step == 0.5 && touchedShare <= 0.5) {
    return keepRatingInRange(starsBefore + 0.5)
  }

  return keepRatingInRange(starsBefore + 1)
}

// The rating a key leads to, or null for a key that does nothing here.
export function readKeyedRating({
  key,
  rating,
  step,
  isRightToLeft,
}: RatingKey): number | null {
  let stepToTheRight: number = step

  if (isRightToLeft) {
    stepToTheRight = -step
  }

  switch (key) {
    case 'ArrowUp':
      return keepRatingInRange(rating + step)

    case 'ArrowDown':
      return keepRatingInRange(rating - step)

    case 'ArrowRight':
      return keepRatingInRange(rating + stepToTheRight)

    case 'ArrowLeft':
      return keepRatingInRange(rating - stepToTheRight)

    case 'Home':
    case '0':
      return 0

    case 'End':
      return STAR_COUNT

    case '1':
    case '2':
    case '3':
    case '4':
    case '5':
      return Number(key)

    default:
      return null
  }
}

// How much of a star is filled, from 0 to 1.
export function readStarFill(rating: number, starIndex: number): number {
  const filledUntil = keepRatingInRange(rating) - starIndex

  if (filledUntil <= 0) {
    return 0
  }

  return Math.min(filledUntil, 1)
}

export function keepRatingInRange(rating: number): number {
  return keepBetween(rating, 0, STAR_COUNT)
}
