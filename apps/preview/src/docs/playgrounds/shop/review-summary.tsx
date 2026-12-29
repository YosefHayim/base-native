import { RatingStars } from 'touchmade/rating-stars'
import { ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const reviewSummaryPlayground = createPlayground({
  control: ReviewSummary,
  apiRows: copy.api,
  otherKitParts: [RatingStars],
  importsByPath: {
    'touchmade/review-summary': { ReviewSummary },
  },
  start: (
    <ReviewSummary
      counts={{ 5: 214, 4: 61, 3: 19, 2: 11, 1: 7 }}
      helpfulCritical={{
        id: 'jonas',
        author: copy.criticalAuthor,
        stars: 2,
        title: copy.criticalTitle,
        text: copy.criticalText,
        helpfulCount: 63,
      }}
      helpfulGood={{
        id: 'marit',
        author: copy.goodAuthor,
        stars: 5,
        title: copy.goodTitle,
        text: copy.goodText,
        helpfulCount: 48,
      }}
      locale={copy.locale}
      topics={[
        { id: 'glaze', label: 'glaze', count: 124, happyCount: 117 },
        { id: 'heavy', label: 'heavy', count: 58, happyCount: 24 },
        { id: 'delivery', label: 'delivery', count: 41, happyCount: 15 },
      ]}
      value={{ stars: null, topicId: null }}
      onValueChange={changesSetting('value')}
    />
  ),
  dataTypes: {
    helpfulGood: 'Review',
    helpfulCritical: 'Review',
    value: 'ReviewFilter',
  },
  leavesOut: ['defaultValue', 'shownCount'],
  kinds: {
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
  isWide: true,
})
