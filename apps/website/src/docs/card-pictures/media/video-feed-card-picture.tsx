import { Image, StyleSheet, View } from 'react-native'
import { type FeedAction, VideoFeed } from 'touchmade/video-feed'

import copy from '@/copy/video-feed.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { FILM_CLIPS } from '@/examples/media/video-feed-player'
import { films } from '@/sound/films'

const STILL_ACTIONS: readonly FeedAction[] = [
  {
    id: 'like',
    icon: 'heart',
    label: copy.likeLabel,
    count: 1285,
    pressed: true,
  },
  { id: 'comment', icon: 'comment', label: copy.commentLabel, count: 86 },
]

const STILL_CLIPS = FILM_CLIPS.map(function addActions(clip) {
  return { ...clip, actions: STILL_ACTIONS }
})

export function VideoFeedCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={440} cardPictureWidth={248}>
      <View style={styles.phone}>
        <VideoFeed
          arrows={false}
          clips={STILL_CLIPS}
          defaultPlaying={false}
          entrance="none"
          height={440}
          label={copy.sampleLabel}
          locale="en"
          progress={0.4}
          renderClip={showStill}
        />
      </View>
    </FittedCardPicture>
  )
}

// Only the picture: a small card on a long page plays no film.
function showStill(clip: (typeof STILL_CLIPS)[number]) {
  return (
    <Image
      source={{ uri: films[clip.film].posterAddress }}
      style={styles.still}
    />
  )
}

const styles = StyleSheet.create({
  phone: {
    width: 248,
  },
  still: {
    width: '100%',
    height: '100%',
  },
})
