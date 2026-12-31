import type { ReactNode } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import type { Review } from './review-summary-review'
import {
  countFiltered,
  isFiltering,
  NO_REVIEW_FILTER,
  type ReviewCounts,
  type ReviewFilter,
  type ReviewTopic,
  readHappyPercent,
  roundAverage,
  type StarCount,
  sumReviews,
  toggleStars,
  toggleTopic,
} from './review-summary-rules'
import {
  englishReviewSummaryWords,
  type ReviewSummaryWords,
} from './review-summary-words'

export interface ReviewSummaryProps {
  // How many people gave each number of stars: { 5: 214, 4: 61, … }.
  counts: ReviewCounts
  topics?: readonly ReviewTopic[]
  helpfulGood?: Review
  helpfulCritical?: Review
  value?: ReviewFilter
  defaultValue?: ReviewFilter
  // Load the reviews that fit and show them under this.
  onValueChange?: (filter: ReviewFilter) => void
  // How many fit stars and a word together. Only your app can count that.
  shownCount?: number
  color?: string
  locale?: string
  words?: SomeWords<ReviewSummaryWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const NO_TOPICS: readonly ReviewTopic[] = []

// The numbers, the words and the chosen filter.
export function useReviewSummary({
  counts,
  topics = NO_TOPICS,
  helpfulGood,
  helpfulCritical,
  value,
  defaultValue = NO_REVIEW_FILTER,
  onValueChange,
  shownCount,
  locale: passedLocale,
  words: passedWords,
}: ReviewSummaryProps) {
  const words = useWords(
    'reviewSummary',
    englishReviewSummaryWords,
    passedWords,
  )
  const locale = useLocale(passedLocale)
  const [filter, changeFilter] = useOwnValue(value, defaultValue, onValueChange)

  const { total, average } = sumReviews(counts)
  const numbers = new Intl.NumberFormat(locale, { numberingSystem: 'latn' })
  const averageNumbers = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    numberingSystem: 'latn',
  })

  function writeCount(count: number) {
    return numbers.format(count)
  }

  function writeReviews(count: number) {
    return words.reviews(count).replace('{count}', writeCount(count))
  }

  function describeStars(stars: StarCount) {
    return words.averageStars.replace('{average}', averageNumbers.format(stars))
  }

  function writeHelpfulLine({ helpfulCount }: Review) {
    if (helpfulCount == null || helpfulCount == 0) {
      return null
    }

    return words.foundHelpful(writeCount(helpfulCount))
  }

  const chosenTopic = topics.find(function isChosen(topic) {
    return topic.id == filter.topicId
  })

  // "124 reviews about glaze, 92% of them happy".
  function writeFilterLine() {
    const parts: string[] = []
    const count = shownCount ?? countFiltered({ filter, counts, topics })

    if (isFiltering(filter) == false) {
      return ''
    }

    if (count != null) {
      parts.push(writeReviews(count))
    }

    if (filter.stars != null) {
      parts.push(words.withStars(filter.stars))
    }

    if (chosenTopic != null) {
      parts.push(words.withTopic.replace('{topic}', chosenTopic.label))
    }

    const line = parts.join(' ')

    return `${line.charAt(0).toUpperCase()}${line.slice(1)}`
  }

  function writeHappyShare(topic: ReviewTopic) {
    const percents = new Intl.NumberFormat(locale, {
      style: 'percent',
      numberingSystem: 'latn',
    })

    return percents.format(readHappyPercent(topic) / 100)
  }

  const shownAverage = averageNumbers.format(roundAverage(average))
  let happyShareLine = null

  if (chosenTopic != null && filter.stars == null) {
    happyShareLine = words.happyShare.replace(
      '{percent}',
      writeHappyShare(chosenTopic),
    )
  }

  const helpfulChoices = [
    { heading: words.helpfulGood, review: helpfulGood },
    { heading: words.helpfulCritical, review: helpfulCritical },
  ]
  const helpfulReviews = []

  for (const { heading, review } of helpfulChoices) {
    if (review != null) {
      helpfulReviews.push({
        heading,
        review,
        helpfulLine: writeHelpfulLine(review),
        search: chosenTopic?.label ?? '',
        spokenStars: describeStars(review.stars),
        writeDate: function writeDate(date: string) {
          return writeReviewDate(date, locale)
        },
      })
    }
  }

  return {
    words,
    total,
    average,
    shownAverage,
    totalReviews: writeReviews(total),
    spokenAverage: `${words.averageStars.replace('{average}', shownAverage)}, ${writeReviews(total)}`,
    topics,
    starBars: {
      chosenStars: filter.stars,
      counts,
      total,
      writeCount,
      describeRow: function describeRow(stars: StarCount) {
        return words.starsRow(stars, writeReviews(counts[stars]))
      },
      onPress: function filterByStars(stars: StarCount) {
        changeFilter(toggleStars(filter, stars))
      },
    },
    topicChips: {
      chosenId: filter.topicId,
      topics,
      writeCount,
      describeTopic: function describeTopic(topic: ReviewTopic) {
        return words.topicSpoken
          .replace('{topic}', topic.label)
          .replace('{reviews}', writeReviews(topic.count))
          .replace('{percent}', writeHappyShare(topic))
      },
      onPress: function filterByTopic(topicId: string) {
        changeFilter(toggleTopic(filter, topicId))
      },
    },
    filterLine: writeFilterLine(),
    happyShareLine,
    showAll: function showAll() {
      changeFilter(NO_REVIEW_FILTER)
    },
    helpfulReviews,
  }
}

// 2027-03-12 is that day everywhere, whatever the clock of the phone says.
function writeReviewDate(date: string, locale: string | undefined): string {
  const days = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const [day = date] = date.split('T')

  return days.format(new Date(`${day}T00:00:00Z`))
}

interface ReviewAverageProps {
  spokenName: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// A screen reader hears the average and the count as one picture.
export function ReviewAverage({
  spokenName,
  style,
  children,
}: ReviewAverageProps) {
  return (
    <View
      accessibilityLabel={spokenName}
      accessible={true}
      role="img"
      style={style}
    >
      {children}
    </View>
  )
}

interface ReviewShowAllProps {
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function ReviewShowAll({
  onPress,
  style,
  children,
}: ReviewShowAllProps) {
  return (
    <Pressable accessibilityRole="button" style={style} onPress={onPress}>
      {children}
    </Pressable>
  )
}
