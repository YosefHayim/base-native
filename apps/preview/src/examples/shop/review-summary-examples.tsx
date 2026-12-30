import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { type ReviewFilter, ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function ReviewSummaryExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.filterNote} title={copy.filterTitle}>
        <ExampleCase api={copy.topicApi} name={copy.topicName} span="full">
          <ReviewSummary
            counts={copy.counts}
            defaultValue={byWord}
            helpfulCritical={helpfulCritical}
            helpfulGood={helpfulGood}
            locale={copy.locale}
            topics={copy.topics}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <ReviewSummary
            color="#d9902f"
            counts={copy.manyCounts}
            locale={copy.locale}
          />
        </ExampleCase>
        <ExampleCase api={copy.starsApi} name={copy.starsName} span="half">
          <ReviewSummary
            counts={copy.counts}
            defaultValue={byBoth}
            locale={copy.locale}
            shownCount={6}
            topics={copy.topics.slice(0, 3)}
          />
        </ExampleCase>
        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ReviewSummary counts={copy.fewCounts} locale={copy.locale} />
        </ExampleCase>
        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <ReviewSummary counts={copy.noCounts} locale={copy.locale} />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={styles.hebrew}>
            <DirectionProvider direction="rtl">
              <ReviewSummary
                counts={copy.counts}
                defaultValue={byWord}
                words={hebrewLabels}
                locale="he-IL"
                topics={copy.hebrewTopics}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  hebrew: {
    width: '100%',
  },
})
