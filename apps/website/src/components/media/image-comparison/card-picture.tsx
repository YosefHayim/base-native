import { ImageComparison } from 'touchmade/image-comparison'
import { RoomDrawing } from './room-drawing'
import copy from './words.json'

export function ImageComparisonCardPicture() {
  return (
    <ImageComparison
      after={<RoomDrawing wall="painted" />}
      before={<RoomDrawing wall="bare" />}
      entrance="none"
      label={copy.drawingLabel}
    />
  )
}
