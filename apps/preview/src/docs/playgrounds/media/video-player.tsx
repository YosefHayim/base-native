import { VideoPlayer } from 'touchmade/video-player'

import copy from '@/copy/video-player.json'
import { createPlayground } from '@/docs/playground-section/playground'
import { films } from '@/sound/films'

export const videoPlayerPlayground = createPlayground({
  control: VideoPlayer,
  apiRows: copy.api,
  importsByPath: { 'touchmade/video-player': { VideoPlayer } },
  start: (
    <VideoPlayer
      preload="none"
      seconds={films.marble.seconds}
      thumbnailUrl={films.marble.posterAddress}
      videoUrl={films.marble.address}
    />
  ),
  leavesOut: ['videoUrl', 'thumbnailUrl', 'seconds', 'preload'],
  isWide: true,
})
