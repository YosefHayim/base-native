import { StyleSheet, View } from 'react-native'
import { SectionFooter } from 'touchmade/section-footer'

import copy from '@/copy/section-footer.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function SectionFooterCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={footerCardPictureHeight}
      cardPictureWidth={footerCardPictureWidth}
    >
      <View style={styles.page}>
        <SectionFooter
          changes={priceChanges}
          entrance="none"
          onSave={ignorePress}
          onUndo={ignorePress}
        />
      </View>
    </FittedCardPicture>
  )
}

function ignorePress() {}

const footerCardPictureWidth = 270
const footerCardPictureHeight = 168

const priceChanges = [
  {
    id: 'price',
    label: copy.priceLabel,
    from: copy.priceBefore,
    to: copy.priceAfter,
  },
]

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
