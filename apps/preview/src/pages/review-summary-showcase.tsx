import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { RatingStars } from 'touchmade/rating-stars'
import { type ReviewFilter, ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'
import { docsColors } from '@/docs/docs-colors'
import { WindowBox } from '@/docs/window-box'
import { narrowestTablet } from '@/docs/window-widths'

import { helpfulCritical, helpfulGood } from './review-summary-shop'

const EVERYTHING: ReviewFilter = { stars: null, topicId: null }

export function ReviewSummaryShowcase() {
  const [filter, setFilter] = useState(EVERYTHING)
  const isFiltering = filter.stars != null || filter.topicId != null

  return (
    <WindowBox id="reviews" style={looks.sheet} windowLooks={sheetLooks}>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>

      <ReviewSummary
        color={STAR_COLOR}
        counts={copy.counts}
        entrance="none"
        helpfulCritical={helpfulCritical}
        helpfulGood={helpfulGood}
        locale={copy.locale}
        topics={copy.topics}
        value={filter}
        onValueChange={setFilter}
      />

      <CrossFade name={`${filter.stars}-${filter.topicId}`}>
        {isFiltering && <NewestReviews filter={filter} />}
      </CrossFade>
    </WindowBox>
  )
}

interface NewestReviewsProps {
  filter: ReviewFilter
}

// What the app loads for a filter. The reviews stand in for its server.
function NewestReviews({ filter }: NewestReviewsProps) {
  const fittingReviews = copy.newest.filter(function fits(review) {
    const hasStars = filter.stars == null || review.stars == filter.stars
    const hasTopic =
      filter.topicId == null || review.topicIds.includes(filter.topicId)

    return hasStars && hasTopic
  })

  if (fittingReviews.length == 0) {
    return <Text style={looks.note}>{copy.showcaseNone}</Text>
  }

  return (
    <View>
      <Text style={looks.newestTitle}>{copy.showcaseMore}</Text>

      {fittingReviews.map(function showReview(review) {
        return (
          <View key={review.id} style={looks.review}>
            <View style={looks.author}>
              <Text style={looks.name}>{review.author}</Text>
              <RatingStars
                color={STAR_COLOR}
                entrance="none"
                size="sm"
                value={review.stars}
              />
            </View>
            <Text style={looks.words}>{review.text}</Text>
          </View>
        )
      })}
    </View>
  )
}

const STAR_COLOR = '#d9902f'

const sheetLooks = [
  { below: narrowestTablet, look: { paddingInline: 18, paddingBlock: 20 } },
]

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 640,
    gap: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  newestTitle: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.15,
    lineHeight: 22,
  },
  review: {
    gap: 4,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: design.border,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  words: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 21,
  },
})
