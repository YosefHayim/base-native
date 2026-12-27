import { type FeedAction, VideoFeed } from 'base-native/video-feed'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/video-feed.json'
import { drawFilm, FILM_CLIPS } from '@/pages/video-feed-player'

import { FittedSample } from './sample-frame'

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

export function VideoFeedSample() {
  return (
    <FittedSample sampleHeight={440} sampleWidth={248}>
      <View style={looks.phone}>
        <VideoFeed
          arrows={false}
          clips={STILL_CLIPS}
          defaultPlaying={false}
          entrance="none"
          height={440}
          label={copy.sampleLabel}
          locale="en"
          progress={0.4}
          renderClip={drawFilm}
        />
      </View>
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  phone: {
    width: 248,
  },
})
