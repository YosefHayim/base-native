import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { RatingStars } from '../sliders/rating-stars'
import { StarBars } from './review-summary-bars'
import { HelpfulReview, type Review } from './review-summary-review'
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
import { TopicChips } from './review-summary-topics'
import {
  englishReviewSummaryWords,
  type ReviewSummaryWords,
} from './review-summary-words'

export type { Review } from './review-summary-review'
export type {
  ReviewCounts,
  ReviewFilter,
  ReviewTopic,
  StarCount,
} from './review-summary-rules'

interface ReviewSummaryProps {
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

export function ReviewSummary({
  counts,
  topics = NO_TOPICS,
  helpfulGood,
  helpfulCritical,
  value,
  defaultValue = NO_REVIEW_FILTER,
  onValueChange,
  shownCount,
  color,
  locale: ownLocale,
  words: ownWords,
  style,
  entrance,
}: ReviewSummaryProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const words = useWords('reviewSummary', englishReviewSummaryWords, ownWords)
  const locale = useLocale(ownLocale)
  const [storedFilter, setStoredFilter] = useState(defaultValue)

  const filter = value ?? storedFilter
  const { total, average } = sumReviews(counts)
  const numbers = new Intl.NumberFormat(locale, { numberingSystem: 'latn' })
  const averageNumbers = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    numberingSystem: 'latn',
  })
  const starColor = color ?? design.foreground

  function changeFilter(nextFilter: ReviewFilter) {
    setStoredFilter(nextFilter)
    onValueChange?.(nextFilter)
  }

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

  if (total == 0) {
    return (
      <Entrance preset={entrance} style={[looks.outside, style]}>
        <View style={looks.empty}>
          <RatingStars entrance="none" size="lg" value={0} />
          <Text style={looks.emptyTitle}>{words.noReviews}</Text>
          <Text style={looks.quiet}>{words.noReviewsNote}</Text>
        </View>
      </Entrance>
    )
  }

  const chosenTopic = topics.find(function isChosen(topic) {
    return topic.id == filter.topicId
  })
  const filterLine = writeFilterLine()
  const shownAverage = averageNumbers.format(roundAverage(average))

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

  const helpfulReviews = [
    { heading: words.helpfulGood, review: helpfulGood },
    { heading: words.helpfulCritical, review: helpfulCritical },
  ]

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View style={looks.top}>
        <View
          accessibilityLabel={`${words.averageStars.replace(
            '{average}',
            shownAverage,
          )}, ${writeReviews(total)}`}
          accessible={true}
          role="img"
          style={looks.average}
        >
          <Text style={looks.averageNumber}>{shownAverage}</Text>
          <View style={looks.underAverage}>
            <RatingStars
              color={starColor}
              entrance="none"
              size="md"
              value={average}
            />
            <Text style={looks.quiet}>{writeReviews(total)}</Text>
          </View>
        </View>

        <View style={looks.bars}>
          <StarBars
            chosenStars={filter.stars}
            color={starColor}
            counts={counts}
            describeRow={function describeRow(stars) {
              return words.starsRow(stars, writeReviews(counts[stars]))
            }}
            total={total}
            writeCount={writeCount}
            onPress={function filterByStars(stars) {
              changeFilter(toggleStars(filter, stars))
            }}
          />
        </View>
      </View>

      {topics.length > 0 && (
        <View style={looks.topics}>
          <View>
            <Text style={looks.title}>{words.mentions}</Text>
            <Text style={looks.quiet}>{words.mentionsNote}</Text>
          </View>
          <TopicChips
            chosenId={filter.topicId}
            describeTopic={function describeTopic(topic) {
              return words.topicSpoken
                .replace('{topic}', topic.label)
                .replace('{reviews}', writeReviews(topic.count))
                .replace('{percent}', writeHappyShare(topic))
            }}
            topics={topics}
            writeCount={writeCount}
            onPress={function filterByTopic(topicId) {
              changeFilter(toggleTopic(filter, topicId))
            }}
          />
        </View>
      )}

      <View>
        <Announcement words={filterLine} />
        <CrossFade name={filterLine}>
          {filterLine != '' && (
            <View style={looks.filter}>
              <View style={looks.filterWords}>
                <Text style={looks.filterLine}>{filterLine}</Text>
                {chosenTopic != null && filter.stars == null && (
                  <Text style={looks.quiet}>
                    {words.happyShare.replace(
                      '{percent}',
                      writeHappyShare(chosenTopic),
                    )}
                  </Text>
                )}
              </View>
              <Pressable
                accessibilityRole="button"
                style={looks.showAll}
                onPress={function showAll() {
                  changeFilter(NO_REVIEW_FILTER)
                }}
              >
                <Text style={looks.showAllLabel}>{words.showAll}</Text>
              </Pressable>
            </View>
          )}
        </CrossFade>
      </View>

      <View style={looks.reviews}>
        {helpfulReviews.map(function drawReview({ heading, review }) {
          if (review == null) {
            return null
          }

          return (
            <HelpfulReview
              color={starColor}
              heading={heading}
              helpfulLine={writeHelpfulLine(review)}
              key={review.id}
              review={review}
              search={chosenTopic?.label ?? ''}
              spokenStars={describeStars(review.stars)}
              writeDate={function writeDate(date) {
                return writeReviewDate(date, locale)
              }}
            />
          )
        })}
      </View>
    </Entrance>
  )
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 20,
    },
    // The bars move beside the average where there is room.
    top: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 40,
      rowGap: 12,
    },
    average: {
      flexDirection: 'row',
      flexGrow: 1,
      alignItems: 'center',
      gap: 14,
    },
    averageNumber: {
      color: design.foreground,
      fontSize: 52,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -2,
      lineHeight: 58,
    },
    underAverage: {
      gap: 4,
    },
    bars: {
      flexGrow: 3,
      flexShrink: 1,
      flexBasis: 248,
      minWidth: 0,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontWeight: '600',
      letterSpacing: -0.15,
      lineHeight: Math.round((design.labelSize + 1) * 1.45),
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: Math.round((design.labelSize - 1) * 1.45),
    },
    topics: {
      gap: 10,
    },
    filter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingStart: 14,
      paddingEnd: 4,
      paddingVertical: 4,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    filterWords: {
      flex: 1,
      paddingVertical: 6,
    },
    filterLine: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    showAll: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 10,
    },
    showAllLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    reviews: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'stretch',
      gap: 12,
    },
    empty: {
      alignItems: 'center',
      gap: 4,
      paddingVertical: 28,
    },
    emptyTitle: {
      marginTop: 10,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
