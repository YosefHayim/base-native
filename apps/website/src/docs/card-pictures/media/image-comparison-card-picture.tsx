import { ImageComparison } from 'touchmade/image-comparison'

import copy from '@/copy/image-comparison.json'
import { RoomDrawing } from '@/examples/media/room-drawing'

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
