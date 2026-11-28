import { RatingBadge } from 'base-native/rating-badge'
import { theme } from 'base-native/theme'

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
        subtitle={copy.badgeSubtitle}
        title={copy.badgeTitle}
        value={5}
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

const WREATH_OVERLAP = 2
const STAR_COUNT = 5

// A system-font glyph is about half the font size. Size m draws a 16 star.

const labelGlyphWidth = theme.labelSize * 0.5
const starGapCount = STAR_COUNT - 1
const starRowWidth = STAR_COUNT * 16 + starGapCount * 2
const badgeTitleWidth = copy.badgeTitle.length * labelGlyphWidth
const badgeMiddleWidth =
  readWider(badgeTitleWidth, starRowWidth) + labelGlyphWidth
const ratingSampleWidth =
  36 + 36 - WREATH_OVERLAP - WREATH_OVERLAP + badgeMiddleWidth
const ratingSampleHeight = 81
