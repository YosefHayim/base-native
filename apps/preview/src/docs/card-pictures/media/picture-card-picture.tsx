import { StyleSheet, View } from 'react-native'
import { Picture } from 'touchmade/picture'

import copy from '@/copy/picture.json'
import {
  drawStillPhoto,
  drawWaitingPhoto,
  WALK_PHOTO,
} from '@/examples/media/picture-photos'
import { WALK_PREVIEW } from '@/examples/media/picture-previews'

// The same photo twice: while it loads, and when it is there.
export function PictureCardPicture() {
  return (
    <View style={styles.pair}>
      <Picture
        entrance="none"
        label={copy.walkLabel}
        preview={WALK_PREVIEW}
        renderImage={drawWaitingPhoto}
        source={WALK_PHOTO}
        style={styles.picture}
        focus={copy.walkFocus}
      />
      <Picture
        entrance="none"
        focus={copy.walkFocus}
        label={copy.walkLabel}
        renderImage={drawStillPhoto}
        source={WALK_PHOTO}
        style={styles.picture}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  pair: {
    width: 192,
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 8,
  },
  picture: {
    width: 92,
    height: 132,
  },
})
