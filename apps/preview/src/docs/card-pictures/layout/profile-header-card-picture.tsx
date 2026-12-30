import { StyleSheet, View } from 'react-native'
import { Card } from 'touchmade/card'
import { ProfileHeader } from 'touchmade/profile-header'

import copy from '@/copy/profile-header.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ProfileHeaderCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={headerCardPictureHeight}
      cardPictureWidth={headerCardPictureWidth}
    >
      <View style={styles.page}>
        <Card entrance="none">
          <ProfileHeader
            defaultValue="baking"
            description={copy.orderNote}
            entrance="none"
            states={copy.orderStates}
            title={copy.orderTitle}
          />
        </Card>
      </View>
    </FittedCardPicture>
  )
}

const headerCardPictureWidth = 300
const headerCardPictureHeight = 168

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
