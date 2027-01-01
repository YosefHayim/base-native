import { StyleSheet, View } from 'react-native'
import { ActivityFeed } from 'touchmade/activity-feed'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function ActivityFeedCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={feedCardPictureHeight}
      cardPictureWidth={feedCardPictureWidth}
    >
      <View style={styles.page}>
        <ActivityFeed entrance="none" items={twoItems} />
      </View>
    </FittedCardPicture>
  )
}

const feedCardPictureWidth = 290
const feedCardPictureHeight = 200
const twoItems = copy.items.slice(0, 2)

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
