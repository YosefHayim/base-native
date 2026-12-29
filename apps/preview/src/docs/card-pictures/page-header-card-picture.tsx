import { StyleSheet, View } from 'react-native'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

import { FittedCardPicture } from './card-picture-frame'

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
