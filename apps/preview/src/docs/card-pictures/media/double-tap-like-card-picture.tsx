import { StyleSheet, View } from 'react-native'
import { DoubleTapLike } from 'touchmade/double-tap-like'
import { HeartPicture } from 'touchmade/parts/double-tap-like-heart'

import copy from '@/copy/double-tap-like.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function DoubleTapLikeCardPicture() {
  return (
    <DoubleTapLike
      defaultLiked
      entrance="none"
      label={copy.sampleLabel}
      style={styles.card}
    >
      <View style={styles.picture}>
        <MadeiraPicture place="peaks" />
        <View style={styles.heart}>
          <HeartPicture color="#e5484d" side={72} />
        </View>
      </View>
    </DoubleTapLike>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
  picture: {
    aspectRatio: 1.3,
  },
  heart: {
    position: 'absolute',
    top: 28,
    start: 52,
    transform: [{ rotate: '-12deg' }],
  },
})
