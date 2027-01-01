import { Image } from 'react-native'
import { VideoFeed } from 'touchmade/video-feed'

import copy from '@/copy/video-feed.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const phoneWidth = { width: 280 }
const wholeClip = { flex: 1 }

const stillClips = [
  {
    ...copy.clips.sea,
    id: 'sea',
    picture: (
      <Image
        alt=""
        source={{ uri: copy.playgroundPhotoAddress }}
        style={wholeClip}
      />
    ),
  },
]

export const videoFeedPlayground = createPlayground({
  control: VideoFeed,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/video-feed': { VideoFeed },
    'react-native': { Image },
  },
  start: (
    <VideoFeed
      clips={stillClips}
      height={460}
      label={copy.sampleLabel}
      playing
      progress={0.4}
      style={phoneWidth}
      onPlayingChange={changesSetting('playing')}
    />
  ),
  kinds: {
    height: { type: 'number', least: 320, most: 560, step: 20 },
    progress: { type: 'number', least: 0, most: 1, step: 0.05 },
  },
  leavesOut: ['value', 'defaultValue', 'defaultPlaying'],
})
