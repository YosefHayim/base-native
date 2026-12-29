import { StyleSheet, View } from 'react-native'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function PageHeaderCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={pageHeaderCardPictureHeight}
      cardPictureWidth={pageHeaderCardPictureWidth}
    >
      <PageHeader
        crumbs={copy.crumbs}
        entrance="none"
        picture={
          <View style={looks.picture}>
            <MadeiraPicture place="waterfall" />
          </View>
        }
        primaryLabel={copy.join}
        title={copy.showcaseTitle}
      />
    </FittedCardPicture>
  )
}

const pageHeaderCardPictureWidth = 340
const pageHeaderCardPictureHeight = 410

const looks = StyleSheet.create({
  picture: {
    flex: 1,
  },
})
