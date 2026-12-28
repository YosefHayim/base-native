import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { type ReviewFilter, ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { helpfulCritical, helpfulGood } from './review-summary-shop'

const byWord: ReviewFilter = { stars: null, topicId: 'heavy' }
const byBoth: ReviewFilter = { stars: 2, topicId: 'heavy' }

const hebrewLabels = {
  ...copy.hebrewLabels,
  reviews() {
    return copy.hebrewReviews
  },
  withStars(stars: number) {
    return copy.hebrewStars.replace('{stars}', String(stars))
  },
}

export function ReviewSummaryPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.filterNote} title={copy.filterTitle}>
        <SampleCase api={copy.topicApi} name={copy.topicName} span="full">
          <ReviewSummary
            counts={copy.counts}
            defaultValue={byWord}
            helpfulCritical={helpfulCritical}
            helpfulGood={helpfulGood}
            locale={copy.locale}
            topics={copy.topics}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <ReviewSummary
            color="#d9902f"
            counts={copy.manyCounts}
            locale={copy.locale}
          />
        </SampleCase>
        <SampleCase api={copy.starsApi} name={copy.starsName} span="half">
          <ReviewSummary
            counts={copy.counts}
            defaultValue={byBoth}
            locale={copy.locale}
            shownCount={6}
            topics={copy.topics.slice(0, 3)}
          />
        </SampleCase>
        <SampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ReviewSummary counts={copy.fewCounts} locale={copy.locale} />
        </SampleCase>
        <SampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <ReviewSummary counts={copy.noCounts} locale={copy.locale} />
        </SampleCase>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={looks.hebrew}>
            <DirectionProvider direction="rtl">
              <ReviewSummary
                counts={copy.counts}
                defaultValue={byWord}
                labels={hebrewLabels}
                locale="he-IL"
                topics={copy.hebrewTopics}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  hebrew: {
    width: '100%',
  },
})
