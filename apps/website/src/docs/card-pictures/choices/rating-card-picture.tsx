import { StyleSheet, View } from 'react-native'
import { RatingBadge } from 'touchmade/rating-badge'

import copy from '@/copy/rating.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function RatingCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={ratingCardPictureHeight}
      cardPictureWidth={ratingCardPictureWidth}
    >
      <View style={styles.page}>
        <RatingBadge
          entrance="none"
          description={copy.badgeSubtitle}
          title={copy.badgeTitle}
          value={nearlyFullScore}
        />
      </View>
    </FittedCardPicture>
  )
}

const nearlyFullScore = 4.8
const ratingCardPictureWidth = 240
const ratingCardPictureHeight = 100

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
