import { Image } from 'react-native'
import { AspectRatio } from 'touchmade/aspect-ratio'

import copy from '@/copy/aspect-ratio.json'

import { createPlayground } from '@/docs/playground-section/playground'

const wideFrame = { width: 320, maxWidth: '100%' } as const
const filledFrame = { width: '100%', height: '100%' } as const

export const aspectRatioPlayground = createPlayground({
  control: AspectRatio,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/aspect-ratio': { AspectRatio },
    'react-native': { Image },
  },
  start: (
    <AspectRatio ratio={1.5} style={wideFrame}>
      <Image
        accessibilityLabel={copy.showcasePhotoLabel}
        source={{ uri: copy.showcasePhotoAddress }}
        style={filledFrame}
      />
    </AspectRatio>
  ),
  kinds: { ratio: { type: 'number', least: 0.75, most: 2.5, step: 0.25 } },
})
