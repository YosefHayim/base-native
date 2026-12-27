import { design } from 'base-native/design'
import { RatingBadge } from 'base-native/rating-badge'

import copy from '@/copy/rating.json'

import { FittedSample } from './sample-frame'

export function RatingSample() {
  return (
    <FittedSample
      sampleHeight={ratingSampleHeight}
      sampleWidth={ratingSampleWidth}
    >
      <RatingBadge
        entrance="none"
        description={copy.badgeSubtitle}
        title={copy.badgeTitle}
        value={fullScore}
      />
    </FittedSample>
  )
}

function readWider(left: number, right: number): number {
  const isLeftWider = left > right

  if (isLeftWider) {
    return left
  }

  return right
}

const fullScore = 5
const wreathWidth = 36
const wreathHeight = 81
const wreathOverlap = 2
const starCount = 5
const starSide = 16
const starGap = 2

// A system-font glyph is about half the font size. Size m draws a 16 star.
const labelAdvanceRatio = 0.5
const labelGlyphWidth = design.labelSize * labelAdvanceRatio
const starGapCount = starCount - 1
const starRowWidth = starCount * starSide + starGapCount * starGap
const badgeTitleWidth = copy.badgeTitle.length * labelGlyphWidth
const badgeMiddleWidth =
  readWider(badgeTitleWidth, starRowWidth) + labelGlyphWidth
const ratingSampleWidth =
  wreathWidth + wreathWidth - wreathOverlap - wreathOverlap + badgeMiddleWidth
const ratingSampleHeight = wreathHeight
