import { Image } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { DoubleTapLike } from 'touchmade/double-tap-like'

import copy from '@/copy/double-tap-like.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const cardWidth = { width: 280 }
const pictureShape = { aspectRatio: 1 }

export const doubleTapLikePlayground = createPlayground({
  control: DoubleTapLike,
  apiRows: copy.api,
  otherKitParts: [Avatar],
  importsByPath: {
    'touchmade/double-tap-like': { DoubleTapLike },
    'react-native': { Image },
  },
  start: (
    <DoubleTapLike
      label={copy.playgroundLabel}
      liked={false}
      style={cardWidth}
      onLikedChange={changesSetting('liked')}
    >
      <Image
        source={{ uri: copy.playgroundPhotoAddress }}
        style={pictureShape}
      />
    </DoubleTapLike>
  ),
  leavesOut: ['defaultLiked'],
})
