import { StyleSheet, View } from 'react-native'
import { SectionHeader } from 'touchmade/section-header'

import copy from '@/copy/section-header.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function SectionHeaderCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={headerCardPictureHeight}
      cardPictureWidth={headerCardPictureWidth}
    >
      <View style={styles.page}>
        <SectionHeader
          action={{ label: copy.add, icon: 'plus' }}
          count={copy.breads.length}
          description={copy.sectionNote}
          entrance="none"
          onSearchTextChange={ignoreSearch}
          title={copy.sectionTitle}
        />
      </View>
    </FittedCardPicture>
  )
}

function ignoreSearch() {}

const headerCardPictureWidth = 280
const headerCardPictureHeight = 168

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
