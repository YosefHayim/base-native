import { StyleSheet, View } from 'react-native'
import { RatingStars } from '../choices/rating-stars'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { HighlightText } from '../words-and-labels/highlight-text'
import { ShowMore } from '../words-and-labels/show-more'
import { Text } from '../words-and-labels/text'
import type { StarCount } from './review-summary-rules'

export interface Review {
  id: string
  author: string
  stars: StarCount
  title?: string | undefined
  text: string
  // Such as 2027-03-12.
  date?: string | undefined
  // What they bought, such as "Bowl, 24 cm".
  detail?: string | undefined
  helpfulCount?: number | undefined
}

interface HelpfulReviewProps {
  heading: string
  review: Review
  // The word somebody filters by. It is marked in the text.
  search: string
  color: string
  spokenStars: string
  helpfulLine: string | null
  writeDate: (date: string) => string
}

// In a card on a phone.
const LETTERS_IN_FIVE_LINES = 180

export function HelpfulReview({
  heading,
  review,
  search,
  color,
  spokenStars,
  helpfulLine,
  writeDate,
}: HelpfulReviewProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const facts = [review.author]

  if (review.date != null) {
    facts.push(writeDate(review.date))
  }

  if (review.detail != null) {
    facts.push(review.detail)
  }

  return (
    <View style={looks.card}>
      <View style={looks.top}>
        <Text style={looks.heading}>{heading}</Text>
        <View accessibilityLabel={spokenStars} accessible={true} role="img">
          <RatingStars
            color={color}
            entrance="none"
            size="sm"
            value={review.stars}
          />
        </View>
      </View>

      <View style={looks.words}>
        {review.title != null && (
          <HighlightText
            search={search}
            style={looks.title}
            text={review.title}
          />
        )}
        <ShowMore
          entrance="none"
          fadeColor={design.background}
          lines={5}
          seemsLong={review.text.length > LETTERS_IN_FIVE_LINES}
        >
          <HighlightText
            search={search}
            style={looks.text}
            text={review.text}
          />
        </ShowMore>
      </View>

      <View style={looks.facts}>
        <Text style={looks.fact}>{facts.join(' · ')}</Text>
        {helpfulLine != null && <Text style={looks.fact}>{helpfulLine}</Text>}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // Side by side where there is room. Praise and criticism get the same.
    card: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 250,
      minWidth: 0,
      gap: 10,
      padding: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    top: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 8,
      rowGap: 4,
    },
    heading: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    words: {
      flexGrow: 1,
      gap: 4,
    },
    title: {
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: Math.round(design.bodySize * 1.35),
    },
    text: {
      fontSize: design.labelSize + 1,
      lineHeight: Math.round((design.labelSize + 1) * 1.5),
    },
    facts: {
      gap: 2,
    },
    fact: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: Math.round((design.labelSize - 1) * 1.45),
    },
  })

  return looks
}

prepareLooks(describeLooks)
