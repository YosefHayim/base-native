import { StickerPeel } from 'base-native/sticker-peel'

import copy from '@/copy/sticker-peel.json'

import { createPlayground } from '../playground-section/playground'

export const stickerPeelPlayground = createPlayground({
  control: StickerPeel,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sticker-peel': { StickerPeel },
  },
  start: <StickerPeel />,
})
