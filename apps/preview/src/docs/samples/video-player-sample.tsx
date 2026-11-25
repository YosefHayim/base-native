import { VideoPlayer } from 'base-native/video-player'

import copy from '@/copy/video-player.json'

import { FittedSample } from './sample-frame'

export function VideoPlayerSample() {
  return (
    <FittedSample
      sampleHeight={videoSampleHeight}
      sampleWidth={videoSampleWidth}
    >
      <VideoPlayer
        entrance="none"
        showThumbnailOverlay
        thumbnailUrl={copy.thumbnailUrl}
        videoUrl={copy.sampleUrl}
      />
    </FittedSample>
  )
}

const videoFrameWidth = 16
const videoFrameHeight = 9
// Card content on the narrow grid, before the frame scales it.
const narrowCardContentWidth = 220
const videoSampleWidth = narrowCardContentWidth
const videoSampleHeight =
  (videoSampleWidth * videoFrameHeight) / videoFrameWidth
