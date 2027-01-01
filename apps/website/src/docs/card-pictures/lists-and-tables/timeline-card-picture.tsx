import { StyleSheet, View } from 'react-native'
import { Timeline, type TimelineMoment } from 'touchmade/timeline'

import copy from '@/copy/timeline.json'

export function TimelineCardPicture() {
  return (
    <View style={styles.plate}>
      <Timeline entrance="none" moments={orderMoments} />
    </View>
  )
}

const timelineCardPictureWidth = 224

const styles = StyleSheet.create({
  plate: {
    width: timelineCardPictureWidth,
  },
})

const orderMoments: readonly TimelineMoment[] = [
  {
    detail: copy.placedDetail,
    id: 'placed',
    status: 'done',
    title: copy.placedTitle,
    whenLabel: copy.placedWhen,
  },
  {
    detail: copy.shippedDetail,
    id: 'shipped',
    status: 'current',
    title: copy.shippedTitle,
    whenLabel: copy.shippedWhen,
  },
  {
    detail: copy.arrivedDetail,
    id: 'arrived',
    status: 'upcoming',
    title: copy.arrivedTitle,
    whenLabel: copy.arrivedWhen,
  },
]
