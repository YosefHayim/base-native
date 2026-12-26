import { RatingBadge } from 'base-native/rating-badge'
import { RatingStars } from 'base-native/rating-stars'
import { View, type ViewStyle } from 'react-native'

import copy from '@/copy/rating.json'

import { createPlayground } from '../playground-section/playground'

const starsAndBadge: ViewStyle = { alignItems: 'center', gap: 24 }

export const ratingPlayground = createPlayground({
  control: RatingStars,
  apiRows: copy.api,
  importsByPath: {
    'base-native/rating-badge': { RatingBadge },
    'base-native/rating-stars': { RatingStars },
    'react-native': { View },
  },
  start: (
    <View style={starsAndBadge}>
      <RatingStars value={4.5} size="lg" />
      <RatingBadge
        title={copy.badgeTitle}
        description={copy.badgeSubtitle}
        value={5}
      />
    </View>
  ),
  alsoTries: ['RatingBadge variant', 'RatingBadge size'],
  kinds: { value: { type: 'number', least: 0, most: 5, step: 0.5 } },
})
