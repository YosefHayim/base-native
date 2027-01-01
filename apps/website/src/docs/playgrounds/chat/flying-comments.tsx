import { Image } from 'react-native'
import { Entrance } from 'touchmade/entrance'
import { FlyingComments } from 'touchmade/flying-comments'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/flying-comments.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const pictureSize = { width: '100%', height: 220 } as const

export const flyingCommentsPlayground = createPlayground({
  control: FlyingComments,
  apiRows: copy.api,
  importsByPath: {
    'react-native': { Image },
    'touchmade/flying-comments': { FlyingComments },
  },
  otherKitParts: [Entrance, TextField],
  kinds: {
    lanes: { type: 'number', least: 1, most: 5, step: 1 },
    speed: { type: 'number', least: 30, most: 160, step: 10 },
    waitingLimit: { type: 'number', least: 1, most: 20, step: 1 },
  },
  start: (
    <FlyingComments
      comments={copy.comments}
      lanes={4}
      paused={false}
      speed={70}
      waitingLimit={12}
      onPausedChange={changesSetting('paused')}
    >
      <Image source={{ uri: '/media/sea.jpg' }} style={pictureSize} />
    </FlyingComments>
  ),
  leavesOut: ['defaultPaused'],
})
