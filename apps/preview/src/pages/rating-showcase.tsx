import { Button, type ButtonVariant } from 'base-native/button'
import { RatingStars } from 'base-native/rating-stars'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/rating.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ScoreButtonProps {
  score: number
  isChosen: boolean
  onChoose: (score: number) => void
}

const EARLIER_REVIEWS = 128
const EARLIER_AVERAGE = 4.3
const SCORES = [1, 2, 3, 4, 5]

export function RatingShowcase() {
  const [chosenScore, setChosenScore] = useState(0)

  function chooseScore(score: number) {
    if (score == chosenScore) {
      setChosenScore(0)
      return
    }

    setChosenScore(score)
  }

  function showScore(score: number) {
    return (
      <ScoreButton
        isChosen={score == chosenScore}
        key={score}
        onChoose={chooseScore}
        score={score}
      />
    )
  }

  const reviewCount = readReviewCount(chosenScore)
  const average = readAverage(chosenScore)
  const averageText = average.toFixed(1)

  return (
    <ShowcaseSheet>
      <View style={looks.summary}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.average}>{averageText}</Text>
        <RatingStars entrance="none" size="xl" value={average} />
        <Text style={looks.line}>
          {reviewCount} {copy.showcaseReviews}
        </Text>
      </View>

      <View style={looks.yours}>
        <Text style={looks.question}>{copy.showcaseQuestion}</Text>
        <View style={looks.scores}>{SCORES.map(showScore)}</View>
      </View>
    </ShowcaseSheet>
  )
}

function ScoreButton({ score, isChosen, onChoose }: ScoreButtonProps) {
  function handlePress() {
    onChoose(score)
  }

  const variant = pickScoreVariant(isChosen)
  const label = `${score} ★`

  return (
    <Button
      entrance="none"
      label={label}
      onPress={handlePress}
      size="extraSmall"
      variant={variant}
    />
  )
}

function pickScoreVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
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

const looks = StyleSheet.create({
  summary: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  average: {
    color: theme.foreground,
    fontSize: 48,
    fontWeight: '600',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  yours: {
    alignItems: 'center',
    gap: 12,
  },
  question: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  scores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
})
