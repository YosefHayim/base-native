import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { NavBar } from 'touchmade/nav-bar'

import copy from '@/copy/nav-bar.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function NavBarCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={navBarCardPictureHeight}
      cardPictureWidth={navBarCardPictureWidth}
    >
      <View style={styles.plate}>
        <NavBar
          backLabel={copy.back}
          entrance="none"
          title={copy.messageTitle}
          trailingLabel={copy.edit}
        />
      </View>
    </FittedCardPicture>
  )
}

// Both ends of the bar take 112, so a narrower bar leaves no room for a title.
const navBarCardPictureWidth = 300
const navBarCardPictureHeight = 46

const styles = StyleSheet.create({
  plate: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
})
