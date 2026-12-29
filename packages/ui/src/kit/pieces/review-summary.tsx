import { ReviewSummary } from 'touchmade/review-summary'

// How many people gave how many stars.
const starCounts = { 1: 7, 2: 11, 3: 19, 4: 61, 5: 214 }

export function ReviewSummaryPiece() {
  return <ReviewSummary counts={starCounts} />
}
