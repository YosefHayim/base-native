import { StyleSheet, View } from 'react-native'
import { RatingBadge } from 'touchmade/rating-badge'

import copy from '@/copy/rating.json'

import { FittedSample } from './sample-frame'

export function RatingSample() {
  return (
    <FittedSample
      sampleHeight={ratingSampleHeight}
      sampleWidth={ratingSampleWidth}
    >
      <View style={looks.page}>
        <RatingBadge
          entrance="none"
          description={copy.badgeSubtitle}
          title={copy.badgeTitle}
          value={nearlyFullScore}
        />
      </View>
    </FittedSample>
  )
}

const nearlyFullScore = 4.8
const ratingSampleWidth = 240
const ratingSampleHeight = 100

const looks = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
