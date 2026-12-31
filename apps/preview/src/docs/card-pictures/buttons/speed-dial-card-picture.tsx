import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { SpeedDial, type SpeedDialButton } from 'touchmade/speed-dial'

import copy from '@/copy/speed-dial.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function SpeedDialCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={dialCardPictureHeight}
      cardPictureWidth={dialCardPictureWidth}
    >
      <View style={styles.screen}>
        <SpeedDial buttons={dialButtons} entrance="none" open />
      </View>
    </FittedCardPicture>
  )
}

const dialCardPictureWidth = 224
const dialCardPictureHeight = 184

const styles = StyleSheet.create({
  // The open dial is taller than the card, so it hangs from the bottom edge.
  screen: {
    height: dialCardPictureHeight,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: design.radiusLarge,
  },
})

const dialButtons: readonly SpeedDialButton[] = [
  { icon: 'search', label: copy.search },
  { icon: 'plus', label: copy.add },
]
