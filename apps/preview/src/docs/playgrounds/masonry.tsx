import { Masonry } from 'base-native/masonry'

import copy from '@/copy/masonry.json'

import { createPlayground } from '../playground-section/playground'

export const masonryPlayground = createPlayground({
  control: Masonry,
  apiRows: copy.api,
  importsByPath: {
    'base-native/masonry': { Masonry },
  },
  start: <Masonry />,
})
