import { MemoryShelf } from 'base-native/memory-shelf'

import copy from '@/copy/memory-shelf.json'

import { createPlayground } from '../playground-section/playground'

export const memoryShelfPlayground = createPlayground({
  control: MemoryShelf,
  apiRows: copy.api,
  importsByPath: {
    'base-native/memory-shelf': { MemoryShelf },
  },
  start: <MemoryShelf />,
})
