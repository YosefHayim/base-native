import { StyleSheet, View } from 'react-native'

import { RatingStars } from '../choices/rating-stars'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { StarBars } from './review-summary-bars'
import {
  ReviewAverage,
  ReviewShowAll,
  type ReviewSummaryProps,
  useReviewSummary,
} from './review-summary-parts'
import { HelpfulReview } from './review-summary-review'
import { TopicChips } from './review-summary-topics'

export type { Review } from './review-summary-review'
export type {
  ReviewCounts,
  ReviewFilter,
  ReviewTopic,
  StarCount,
} from './review-summary-rules'

export function ReviewSummary(settings: ReviewSummaryProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const summary = useReviewSummary(settings)
  const starColor = settings.color ?? design.foreground
  const whole = [styles.outside, settings.style]

  if (summary.total == 0) {
    return (
      <Entrance preset={settings.entrance} style={whole}>
        <View style={styles.empty}>
          <RatingStars entrance="none" size="lg" value={0} />
          <Text style={styles.emptyTitle}>{summary.words.noReviews}</Text>
          <Text style={styles.quiet}>{summary.words.noReviewsNote}</Text>
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={settings.entrance} style={whole}>
      <View style={styles.top}>
        <ReviewAverage
          spokenName={summary.spokenAverage}
          style={styles.average}
        >
          <Text style={styles.averageNumber}>{summary.shownAverage}</Text>
          <View style={styles.underAverage}>
            <RatingStars
              color={starColor}
              entrance="none"
              size="md"
              value={summary.average}
            />
            <Text style={styles.quiet}>{summary.totalReviews}</Text>
          </View>
        </ReviewAverage>

        <View style={styles.bars}>
          <StarBars {...summary.starBars} color={starColor} />
        </View>
      </View>

      {summary.topics.length > 0 && (
        <View style={styles.topics}>
          <View>
            <Text style={styles.title}>{summary.words.mentions}</Text>
            <Text style={styles.quiet}>{summary.words.mentionsNote}</Text>
          </View>
          <TopicChips {...summary.topicChips} />
        </View>
      )}

      <View>
        <Announcement words={summary.filterLine} />
        <CrossFade name={summary.filterLine}>
          {summary.filterLine != '' && (
            <View style={styles.filter}>
              <View style={styles.filterWords}>
                <Text style={styles.filterLine}>{summary.filterLine}</Text>
                {summary.happyShareLine != null && (
                  <Text style={styles.quiet}>{summary.happyShareLine}</Text>
                )}
              </View>
              <ReviewShowAll style={styles.showAll} onPress={summary.showAll}>
                <Text style={styles.showAllLabel}>{summary.words.showAll}</Text>
              </ReviewShowAll>
            </View>
          )}
        </CrossFade>
      </View>

      <View style={styles.reviews}>
        {summary.helpfulReviews.map(function drawReview(helpful) {
          return (
            <HelpfulReview
              {...helpful}
              color={starColor}
              key={helpful.review.id}
            />
          )
        })}
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
