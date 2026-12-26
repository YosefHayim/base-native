import { ScratchCard } from 'base-native/scratch-card'

import copy from '@/copy/scratch-card.json'

import { createPlayground } from '../playground-section/playground'

export const scratchCardPlayground = createPlayground({
  control: ScratchCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/scratch-card': { ScratchCard },
  },
  start: <ScratchCard />,
})
