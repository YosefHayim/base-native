import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { RatingStars } from 'touchmade/rating-stars'

import copy from '@/copy/rating.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const EARLIER_REVIEWS = 128
const EARLIER_AVERAGE = 4.3

export function RatingShowcase() {
  const [chosenScore, setChosenScore] = useState(0)

  const reviewCount = readReviewCount(chosenScore)
  const average = readAverage(chosenScore)
  const averageText = average.toFixed(1)

  return (
    <ShowcaseSheet>
      <View style={styles.summary}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.average}>{averageText}</Text>
        <RatingStars entrance="none" size="lg" value={average} />
        <Text style={styles.line}>
          {reviewCount} {copy.showcaseReviews}
        </Text>
      </View>

      <View style={styles.yours}>
        <Text style={styles.question}>{copy.showcaseQuestion}</Text>
        <RatingStars
          entrance="none"
          label={copy.showcaseQuestion}
          onValueChange={setChosenScore}
          size="xl"
          step={0.5}
          value={chosenScore}
        />
        <Text style={styles.line}>{readAnswer(chosenScore)}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function readAnswer(chosenScore: number) {
  if (chosenScore == 0) {
    return copy.showcaseHint
  }

  return `${chosenScore} ${copy.showcaseOfFive}`
}

function readReviewCount(chosenScore: number) {
  if (chosenScore == 0) {
    return EARLIER_REVIEWS
  }

  return EARLIER_REVIEWS + 1
}

function readAverage(chosenScore: number) {
  if (chosenScore == 0) {
    return EARLIER_AVERAGE
  }

  const earlierTotal = EARLIER_AVERAGE * EARLIER_REVIEWS
  const newTotal = earlierTotal + chosenScore

  return newTotal / (EARLIER_REVIEWS + 1)
}

const styles = StyleSheet.create({
  summary: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  average: {
    color: design.foreground,
    fontSize: 48,
    fontWeight: '600',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  yours: {
    alignItems: 'center',
    gap: 4,
  },
  question: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
