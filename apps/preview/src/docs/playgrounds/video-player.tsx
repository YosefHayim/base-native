import { VideoPlayer } from 'base-native/video-player'

import copy from '@/copy/video-player.json'

import { createPlayground } from '../playground-section/playground'

export const videoPlayerPlayground = createPlayground({
  control: VideoPlayer,
  apiRows: copy.api,
  importsByPath: { 'base-native/video-player': { VideoPlayer } },
  start: (
    <VideoPlayer videoUrl={copy.sampleUrl} thumbnailUrl={copy.thumbnailUrl} />
  ),
  leavesOut: ['videoUrl', 'thumbnailUrl'],
  isWide: true,
})
