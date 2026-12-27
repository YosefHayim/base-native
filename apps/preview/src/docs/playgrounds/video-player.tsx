import { VideoPlayer } from 'touchmade/video-player'

import copy from '@/copy/video-player.json'

import { createPlayground } from '../playground-section/playground'

export const videoPlayerPlayground = createPlayground({
  control: VideoPlayer,
  apiRows: copy.api,
  importsByPath: { 'touchmade/video-player': { VideoPlayer } },
  start: (
    <VideoPlayer videoUrl={copy.sampleUrl} thumbnailUrl={copy.thumbnailUrl} />
  ),
  leavesOut: ['videoUrl', 'thumbnailUrl'],
  isWide: true,
})
