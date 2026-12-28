import { FilmPlayer } from '@/sound/film-player'
import { films } from '@/sound/films'

import { FittedSample } from './sample-frame'

export function VideoPlayerSample() {
  return (
    <FittedSample
      sampleHeight={videoSampleHeight}
      sampleWidth={videoSampleWidth}
    >
      <FilmPlayer film={films.marble} showThumbnailOverlay />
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
