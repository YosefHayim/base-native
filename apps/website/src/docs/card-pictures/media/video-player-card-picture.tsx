import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { FilmPlayer } from '@/sound/film-player'
import { films } from '@/sound/films'

export function VideoPlayerCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={videoCardPictureHeight}
      cardPictureWidth={videoCardPictureWidth}
    >
      <FilmPlayer film={films.marble} showThumbnailOverlay />
    </FittedCardPicture>
  )
}

const videoFrameWidth = 16
const videoFrameHeight = 9
// Card content on the narrow grid, before the frame scales it.
const narrowCardContentWidth = 220
const videoCardPictureWidth = narrowCardContentWidth
const videoCardPictureHeight =
  (videoCardPictureWidth * videoFrameHeight) / videoFrameWidth
