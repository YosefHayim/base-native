import { StyleSheet, View } from 'react-native'
import { ImageViewer } from 'touchmade/image-viewer'

import copy from '@/copy/image-viewer.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { ThemeScope } from '@/docs/theme/theme-scope'

export function ImageViewerCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={viewerCardPictureSide}
      cardPictureWidth={viewerCardPictureSide}
    >
      <View style={styles.viewer}>
        <ThemeScope themeMode="light">
          <View style={styles.viewer}>
            <ImageViewer
              entrance="none"
              open
              pictures={copy.pictures}
              stage="frame"
            />
          </View>
        </ThemeScope>
      </View>
    </FittedCardPicture>
  )
}

// The framed viewer is 360 high, so a square of that size keeps it balanced.
const viewerCardPictureSide = 360

const styles = StyleSheet.create({
  viewer: {
    width: viewerCardPictureSide,
  },
})
