import { StyleSheet, View } from 'react-native'
import { ActivityFeed } from 'touchmade/activity-feed'

import copy from '@/copy/activity-feed.json'

import { FittedSample } from './sample-frame'

export function ActivityFeedSample() {
  return (
    <FittedSample sampleHeight={feedSampleHeight} sampleWidth={feedSampleWidth}>
      <View style={looks.page}>
        <ActivityFeed entrance="none" items={twoItems} />
      </View>
    </FittedSample>
  )
}

const feedSampleWidth = 290
const feedSampleHeight = 200
const twoItems = copy.items.slice(0, 2)

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
