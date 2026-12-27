import { DoubleTapLike } from 'base-native/double-tap-like'
import { HeartPicture } from 'base-native/double-tap-like-heart'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/double-tap-like.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

export function DoubleTapLikeSample() {
  return (
    <DoubleTapLike
      defaultLiked
      entrance="none"
      label={copy.sampleLabel}
      style={looks.card}
    >
      <View style={looks.picture}>
        <MadeiraPicture place="peaks" />
        <View style={looks.heart}>
          <HeartPicture color="#e5484d" side={72} />
        </View>
      </View>
    </DoubleTapLike>
  )
}

const looks = StyleSheet.create({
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
