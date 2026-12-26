import { ImageComparison } from 'base-native/image-comparison'

import copy from '@/copy/image-comparison.json'
import { RoomDrawing } from '@/pages/room-drawing'

export function ImageComparisonSample() {
  return (
    <ImageComparison
      after={<RoomDrawing wall="painted" />}
      before={<RoomDrawing wall="bare" />}
      entrance="none"
      label={copy.drawingLabel}
    />
  )
}
